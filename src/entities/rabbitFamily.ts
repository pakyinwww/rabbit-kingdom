import * as THREE from 'three';
import type { MountState } from '../systems/ActivityLeaseSystem';
import {
  RabbitDoll,
  type KungFuPose,
  type RabbitDollConfig,
  type RabbitInteractionMode,
  type WalkTreatKind,
} from './RabbitDoll';
import { DialogueCloud } from './DialogueCloud';
import { BOUTIQUE_OUTFIT_IDS, getItemName } from '../data/items';
import { getLocale, t, type BbqFoodId } from '../i18n/translations';
import { BUILDING_256_CENTER, getTerrainHeight, POND_CENTER } from '../world/terrain';
import {
  GEGE_DOLL_CONFIG,
  HAOHAO_DOLL_CONFIG,
  HAOHAO_SUMMER_OUTFIT,
  HAOHAO_WINTER_OUTFIT,
  getDefaultReceptionistSeason,
} from '../world/Apartment256LobbyInterior';
import { getLondonEyeFloorHeight } from '../world/LondonEyeWheel';
import {
  BALLOON_PAD_EXCLUSION_CIRCLES,
  getBalloonFieldFloorHeight,
  resolveBalloonPadExclusion,
} from '../world/HotAirBalloonField';
import {
  getRabbitHomeOwnerProfile,
  RABBIT_HOME_SPEC_BY_ID,
  RABBIT_HOME_SPECS,
  type RabbitHomeActivityAnim,
} from '../world/rabbitHomesData';
import {
  resolveCircleCollisions,
  CHRISTMAS_STALL,
  CLOTHING_STALL,
  getClothingStallSellerSpot,
  type CircleCollider,
  type DuckFoodCallbacks,
  type DuckFoodOutcome,
  type ParkPlaySpot,
  type ParkSpotKind,
  type PlazaBenchData,
  type SlidePathData,
} from '../world/CottageVillage';

export const RABBIT_FAMILY_CONFIGS: RabbitDollConfig[] = [
  {
    // Giant cozy plush rabbit from the user's office chair photo
    id: 'barnaby',
    name: '巨B',
    furColor: '#dccbb3',
    innerEarColor: '#f4efe4',
    noseColor: '#1d1917',
    shirtColor: '#275669',
    shirtAccentColor: '#3d748a',
    shirtPattern: 'wool',
    bowColor: '#e3c066',
    shortsColor: '#6d5037',
    outfitStyle: 'coat',
    underShirtColor: '#999c9c',
    buttonColor: '#e3c066',
    footPadColor: '#efe7d6',
    scale: 1.28,
    seed: 606,
  },
  {
    // Petite floral-dress & linen-vest plush rabbit from the user's photo
    id: 'clover',
    name: '木咀兔',
    furColor: '#d4bfa8',
    innerEarColor: '#f6f4ef',
    noseColor: '#1d1917',
    shirtColor: '#f6f3ea',
    shirtAccentColor: '#5b8db8',
    shirtPattern: 'floral',
    bowColor: '#d6cbb8',
    shortsColor: '#f6f3ea',
    outfitStyle: 'vest',
    vestColor: '#d6cbb8',
    scale: 0.72,
    seed: 707,
  },
  {
    // Bedtime bunny in sky-blue felt tunic, 3 grey dots, lace collar & red gingham scarf
    id: 'bluebell',
    name: '訓覺兔',
    furColor: '#f3f1ea',
    innerEarColor: '#e8c2c7',
    noseColor: '#4a2718',
    shirtColor: '#6690c2',
    shirtAccentColor: '#7ea4d1',
    shirtPattern: 'wool',
    bowColor: '#c94343',
    shortsColor: '#6690c2',
    outfitStyle: 'tunic',
    scarfColor: '#c94343',
    buttonColor: '#d2d4d6',
    scale: 0.88,
    seed: 808,
  },
  {
    // Bedtime white bunny in dark autumn-floral vintage dress
    id: 'maple',
    name: '花裙兔',
    furColor: '#f5f4f0',
    innerEarColor: '#e4daec',
    noseColor: '#593622',
    shirtColor: '#3b281c',
    shirtAccentColor: '#c95b48',
    shirtPattern: 'darkFloral',
    bowColor: '#c95b48',
    shortsColor: '#3b281c',
    outfitStyle: 'dress',
    scale: 1.04,
    seed: 909,
  },
  {
    // Bedtime bunny in brown gingham blouse with dusty-lavender pinafore apron
    id: 'plum',
    name: '白雪雪兔',
    furColor: '#ece5d4',
    innerEarColor: '#ecc5c9',
    noseColor: '#4d2b1b',
    shirtColor: '#f2eadc',
    shirtAccentColor: '#6c5343',
    shirtPattern: 'gingham',
    bowColor: '#b598ad',
    shortsColor: '#9e8496',
    outfitStyle: 'pinafore',
    vestColor: '#b598ad',
    scale: 0.9,
    seed: 1010,
  },
  {
    // Slender warm-taupe bunny in dusty-teal tunic, ear ribbon & dark denim shorts
    id: 'willow',
    name: '蠢蠢',
    furColor: '#cfbca8',
    innerEarColor: '#ebe3d6',
    noseColor: '#1c1816',
    shirtColor: '#3b7a8c',
    shirtAccentColor: '#4c8fa1',
    shirtPattern: 'wool',
    bowColor: '#3b7a8c',
    shortsColor: '#364d6b',
    headFlower: { petalColor: '#7b9bb0', centerColor: '#e8c6be' },
    collarPatchColor: '#f4efe6',
    scale: 1.08,
    seed: 1111,
  },
  {
    // Palm-sized micro baby bunny in blue-white striped tee & pastel lavender-blue skirt
    id: 'bean',
    name: '吊頸兔',
    furColor: '#d6c18e',
    innerEarColor: '#f2ebd9',
    noseColor: '#1c1816',
    shirtColor: '#ffffff',
    shirtAccentColor: '#9ac5dc',
    shirtPattern: 'stripes',
    bowColor: '#a3a8db',
    shortsColor: '#a3a8db',
    outfitStyle: 'dress',
    skirtColor: '#a3a8db',
    scale: 0.42,
    seed: 1212,
  },
  {
    // Cozy bunny wearing soft pink fleece bunny-ear bonnet with 2 pom-poms & brown-white striped hoodie
    id: 'peachy',
    name: '大B 2 號',
    furColor: '#e3d3b8',
    innerEarColor: '#f2bfc8',
    noseColor: '#1b1817',
    shirtColor: '#fff9f2',
    shirtAccentColor: '#a9816b',
    shirtPattern: 'stripes',
    bowColor: '#f2bfc8',
    shortsColor: '#e3d3b8',
    outfitStyle: 'hoodie',
    hoodColor: '#f2bfc8',
    scale: 1.05,
    seed: 1313,
  },
  {
    // Photo 1: Petite bunny in black long-sleeve sweater, fluffy white fur collar & coral floral skirt
    id: 'chloe',
    name: 'Say my name',
    furColor: '#d4bc9c',
    innerEarColor: '#f2ebd9',
    noseColor: '#1b1817',
    shirtColor: '#24272b',
    shirtAccentColor: '#353940',
    shirtPattern: 'wool',
    bowColor: '#e07a6c',
    shortsColor: '#f6f1e7',
    outfitStyle: 'dress',
    furCollarColor: '#f5f2ea',
    skirtColor: '#f6f1e7',
    skirtPattern: 'floral',
    scale: 0.78,
    seed: 1414,
  },
  {
    // Photo 2: Wedding Bride bunny in shimmering white satin gown, sheer veil & pearl bow
    id: 'bride',
    name: '婚B',
    furColor: '#f3efe6',
    innerEarColor: '#efc2ca',
    noseColor: '#4d2917',
    shirtColor: '#fbfaf7',
    shirtAccentColor: '#ffffff',
    shirtPattern: 'wool',
    bowColor: '#ffffff',
    shortsColor: '#fbfaf7',
    outfitStyle: 'bride',
    scale: 0.98,
    seed: 1515,
  },
  {
    // Photo 3: Wedding Groom bunny in glossy charcoal-silver satin tuxedo
    id: 'groom',
    name: '結B',
    furColor: '#dec9ab',
    innerEarColor: '#f4efe4',
    noseColor: '#1b1817',
    shirtColor: '#5c6063',
    shirtAccentColor: '#767b80',
    shirtPattern: 'wool',
    bowColor: '#1b1b1d',
    shortsColor: '#5c6063',
    outfitStyle: 'suit',
    scale: 1.0,
    seed: 1616,
  },
  {
    // Photo 4 (left): White plush bunny with orange-peach polka-dot neck ribbon
    id: 'ribbonWhite',
    name: '白色粗腳兔',
    furColor: '#f5f2ea',
    innerEarColor: '#f2c4cb',
    noseColor: '#4c2616',
    shirtColor: '#f5f2ea',
    shirtAccentColor: '#f5f2ea',
    shirtPattern: 'wool',
    bowColor: '#e87858',
    ribbonPattern: 'polka',
    ribbonAccentColor: '#fff2e6',
    shortsColor: '#f5f2ea',
    outfitStyle: 'ribbon',
    scale: 0.86,
    seed: 1717,
  },
  {
    // Photo 4 (right): Caramel-tan plush bunny with mint-teal polka-dot neck ribbon
    id: 'ribbonTan',
    name: '啡色粗腳兔',
    furColor: '#cdb293',
    innerEarColor: '#efe5d6',
    noseColor: '#1b1817',
    shirtColor: '#cdb293',
    shirtAccentColor: '#cdb293',
    shirtPattern: 'wool',
    bowColor: '#69a69f',
    ribbonPattern: 'polka',
    ribbonAccentColor: '#f7f4e8',
    shortsColor: '#cdb293',
    outfitStyle: 'ribbon',
    scale: 0.86,
    seed: 1818,
  },
  {
    // Photo 5: Big shaggy floppy-ear bunny with navy-white gingham neck bow & cream footpads
    id: 'shaggy',
    name: 'ROSE',
    furColor: '#d4c0a3',
    innerEarColor: '#f0e8da',
    noseColor: '#1b1817',
    shirtColor: '#d4c0a3',
    shirtAccentColor: '#d4c0a3',
    shirtPattern: 'wool',
    bowColor: '#2d3b52',
    ribbonPattern: 'gingham',
    ribbonAccentColor: '#f7f5f0',
    shortsColor: '#d4c0a3',
    outfitStyle: 'ribbon',
    footPadColor: '#efe7d6',
    floppyRightEar: true,
    scale: 1.18,
    seed: 1919,
  },
  {
    // Cozy white plush bunny in cream knit heart-pattern hoodie with long drawstrings & denim shorts
    id: 'heartie',
    name: '大B',
    furColor: '#f4f0e4',
    innerEarColor: '#efc4cc',
    noseColor: '#593822',
    shirtColor: '#f3ece0',
    shirtAccentColor: '#c96775',
    shirtPattern: 'knitHearts',
    bowColor: '#f3ece0',
    shortsColor: '#2f4b6e',
    outfitStyle: 'knitHoodie',
    blindLeftEye: true,
    scale: 1.04,
    seed: 2020,
  },
  {
    id: 'velvet',
    name: '黑裙兔',
    furColor: '#f5efe3',
    innerEarColor: '#edbabe',
    noseColor: '#412525',
    shirtColor: '#151419',
    shirtAccentColor: '#242329',
    shirtPattern: 'wool',
    shortsColor: '#151419',
    outfitStyle: 'sleevelessDress',
    bowColor: '#151419',
    bunnyCharmColor: '#f5a9bd',
    scale: 0.94,
    seed: 2222,
  },
  {
    id: 'poppy',
    name: '手袋兔',
    furColor: '#15141a',
    innerEarColor: '#f4e7d9',
    noseColor: '#603c37',
    eyeRimColor: '#fff5e7',
    shirtColor: '#f3cebd',
    shirtAccentColor: '#c98983',
    shirtPattern: 'corduroy',
    shortsColor: '#b51b42',
    skirtColor: '#b51b42',
    outfitStyle: 'sleevelessDress',
    bowColor: '#b51b42',
    bunnyBag: { color: '#fffaf4', earColor: '#f09cae' },
    scale: 0.92,
    seed: 2323,
  },
  {
    id: 'noel',
    name: '聖誕兔',
    furColor: '#eee4d6',
    innerEarColor: '#e5b7b5',
    noseColor: '#4e302a',
    shirtColor: '#513635',
    shirtAccentColor: '#694c46',
    shirtPattern: 'corduroy',
    shortsColor: '#513635',
    bowColor: '#bf1031',
    outfitStyle: 'santa',
    scale: 0.9,
    seed: 2121,
  },
  {
    ...HAOHAO_DOLL_CONFIG,
    ...(getDefaultReceptionistSeason() === 'winter' ? HAOHAO_WINTER_OUTFIT : HAOHAO_SUMMER_OUTFIT),
  },
  {
    ...GEGE_DOLL_CONFIG,
  },
  {
    // Friendly, approachable sunshine idol bunny (Masaki Aiba) in dark ribbed blazer, white shirt & Arashi-green star pin
    id: 'aiba',
    name: '相葉雅兔',
    furColor: '#f0e7da',
    innerEarColor: '#eec6cc',
    noseColor: '#3a241c',
    shirtColor: '#1e2835',
    shirtAccentColor: '#2d3b4d',
    shirtPattern: 'corduroy',
    bowColor: '#2eb86b',
    shortsColor: '#1b222c',
    outfitStyle: 'coat',
    underShirtColor: '#f6f7f9',
    buttonColor: '#151a22',
    scale: 1.04,
    seed: 2626,
  },
];

export type VehicleKind = 'car' | 'lambo' | 'bike' | 'bus';
export type VehicleTransitionPhase =
  | 'walkingTo'
  | 'boarding'
  | 'dismounting'
  | 'walkingAway';

export interface VehicleTransition {
  phase: VehicleTransitionPhase;
  vehicle: VehicleKind;
  seatRole: 'driver' | 'passenger';
  seatIndex: number;
  progress: number;
  duration: number;
  startPos: THREE.Vector3;
  startYaw: number;
  endPos: THREE.Vector3;
  endYaw: number;
  walkAwayTarget: THREE.Vector3;
  hopHeight: number;
  isPlayer: boolean;
  timer: number;
}

export type RingState = 'none' | 'walkingTo' | 'climbingIn' | 'fighting' | 'climbingOut';

export type IndoorRoomId = 'office' | 'gym' | 'living' | 'kitchen' | 'lobby256' | 'rabbitHome';

export type RabbitHomeRoutineState = 'out' | 'walkingHome' | 'atHomeYard' | 'atHomeInside';

export type PondAiState = 'none' | 'walkingFish' | 'fishing' | 'walkingFeed' | 'feeding';

export interface PondActivityCallbacks {
  tossDuckFood: (
    fromPos: THREE.Vector3,
    targetPos?: THREE.Vector3,
    callbacks?: DuckFoodCallbacks,
    getFacingYaw?: () => number
  ) => DuckFoodOutcome;
  spawnPondRipple: (x: number, z: number, color?: number, maxScale?: number) => void;
}

export interface RabbitActor {
  doll: RabbitDoll;
  dialogueCloud: DialogueCloud;
  homePos: THREE.Vector3;
  staysAtHome: boolean;
  velocity: THREE.Vector3;
  verticalVelocity: number;
  isGrounded: boolean;
  // Gentle autonomous wandering state
  wanderTarget: THREE.Vector3;
  pauseTimer: number;
  hopCooldown: number;
  // Social interaction (hug / plushie play-fight)
  interactionMode: RabbitInteractionMode;
  partner: RabbitActor | null;
  interactionTimer: number;
  interactionCooldown: number;
  // Autonomous BBQ roasting & eating (including freshly caught fish!)
  bbqState: 'none' | 'walking' | 'roasting' | 'eating';
  bbqSpotTarget: THREE.Vector3;
  bbqSeatIndex: number;
  bbqTimer: number;
  bbqEatDuration: number;
  bbqCooldown: number;
  bbqFood: BbqFoodId | null;
  bbqFishColor: string | null;
  bbqFishLabel: string | null;
  bbqRoastElapsed: number;
  pendingFishBbq: boolean;
  // Multi-second handheld snack eating state (from backpack or food gifts)
  snackEatTimer: number;
  snackEatDuration: number;
  snackEatIsDrink: boolean;
  // Handheld walk-and-eat/drink treat (soft-serve ice cream cone or Taiwanese boba milk tea)
  walkTreatKind: WalkTreatKind | null;
  walkTreatTimer: number;
  walkTreatDuration: number;
  walkTreatFlavorIdx: number;
  // Naughty ice-cream face-splat prank state (prankster & splatted victim!)
  iceCreamFaceTimer: number;
  iceCreamFaceFlavorIdx: number;
  iceCreamPrankTarget: RabbitActor | null;
  iceCreamPrankTimer: number;
  iceCreamPrankCooldown: number;
  // Autonomous visit to Taiwanese night market boba stall or Ice Cream Truck
  treatShopState: 'none' | 'walkingToBoba' | 'buyingBoba' | 'walkingToIceCream' | 'buyingIceCream';
  treatShopTarget: THREE.Vector3;
  treatShopYaw: number;
  treatShopTimer: number;
  treatShopCooldown: number;
  treatShopJustBought: WalkTreatKind | null;
  // Autonomous sunny plaza wooden bench (sit for normal bunnies, nap for 訓覺兔!)
  plazaBenchState: 'none' | 'walking' | 'sitting' | 'sleeping';
  plazaBenchSeatIndex: number;
  plazaBenchTimer: number;
  plazaBenchCooldown: number;
  plazaBenchInvited: boolean;
  parkState: 'none' | 'walking' | 'playing';
  parkSpotKind: ParkSpotKind;
  parkSpotTarget: THREE.Vector3;
  parkSeatObject: THREE.Object3D | null;
  parkSpotIndex: number;
  parkTimer: number;
  parkCooldown: number;
  parkInvited: boolean;
  // Autonomous pond fishing & duck feeding
  pondState: PondAiState;
  pondSpotTarget: THREE.Vector3;
  pondSpotIndex: number;
  pondTimer: number;
  pondCooldown: number;
  pondBiteTimer: number;
  pondDidCatch: boolean;
  pondFeedTossTimer: number;
  birdPeckedTimer: number;
  // Autonomous Christmas stall mulled wine drinking & 聖誕兔 pouring
  mulledWineState: 'none' | 'walking' | 'waiting' | 'drinking';
  mulledWineSpotTarget: THREE.Vector3;
  mulledWineSpotIndex: number;
  mulledWineTimer: number;
  mulledWineCooldown: number;
  mulledWineInvited: boolean;
  noelPourTimer: number;
  noelPourTargetPos: THREE.Vector3 | null;
  // Autonomous clothing stall selling (Say my name / 花裙兔 / 黑裙兔) & browsing
  clothingStallState: 'none' | 'walkingToSell' | 'selling' | 'walkingToBrowse' | 'browsing';
  clothingStallSpotTarget: THREE.Vector3;
  clothingStallSpotIndex: number;
  clothingStallTimer: number;
  clothingStallLineTimer: number;
  clothingStallCooldown: number;
  clothingStallServingPlayer: boolean;
  clothingStallServingLeung: boolean;
  clothingTryOnOutfitId: string | null;
  clothingTryOnSwapTimer: number;
  clothingTryOnCount: number;
  clothingShoppingBagTimer: number;
  clothingStallRole: 'none' | 'tryOn' | 'advisor';
  clothingAdvisorLineTimer: number;
  clothingTryOnBuddy: RabbitActor | null;
  clothingLastAdvisedOutfitId: string | null;
  seesawBounceY: number;
  seesawBounceVy: number;
  slidePhase: 'none' | 'climbing' | 'sliding';
  slideProgress: number;
  flyTimer: number;
  flyCooldown: number;
  flyAltitude: number;
  kungfuPose: KungFuPose;
  kungfuTimer: number;
  kungfuCooldown: number;
  laiseeTimer: number;
  laiseeCooldown: number;
  laiseeTargetPos: THREE.Vector3 | null;
  chapelSpot: THREE.Vector3 | null;
  chapelDutyActive: boolean;
  chapelDutyTimer: number;
  chapelPhotoCallTimer: number;
  pushTimer: number;
  knockedDownTimer: number;
  knockVelocity: THREE.Vector3;
  /** 0..1 dizziness buildup from spinning fast on the merry-go-round. */
  dizzy: number;
  /** Tracks which escalating dizzy speech bubble stage (0, 1, 2) has already been shown. */
  dizzyLineStage: number;
  inRingMatch: boolean;
  ringState: RingState;
  ringCornerPos: THREE.Vector3;
  ringEntryPos: THREE.Vector3;
  ringAnimProgress: number;
  ringAnimStartPos: THREE.Vector3;
  isNpcDriving: boolean;
  isNpcBiking: boolean;
  isOnBus: boolean;
  isOnFerrisWheel: boolean;
  isOnHotAirBalloon: boolean;
  isOnBoatTrip: boolean;
  isPlayingSnowPiano: boolean;
  readonly isOnOutdoorRide: boolean;
  isRepairingLamp: boolean;
  isLaunchingFireworks: boolean;
  isReplacingBbqFood: boolean;
  isInStallEvent: boolean;
  isInCatwalkEvent: boolean;
  isInFounderPatrolEvent: boolean;
  isInDojoRaidEvent: boolean;
  isInBandShowEvent: boolean;
  isInLeungKickEvent: boolean;
  isInHomeGathering: boolean;
  isOnPicnic: boolean;
  indoorRoom: IndoorRoomId | null;
  isWalkingToIndoorDoor: boolean;
  // Autonomous go-out vs stay-at-home personal life routine
  homeRoutine: RabbitHomeRoutineState;
  homeRoutineTimer: number;
  homeActivityMode: 'rest' | 'hobby';
  homeLineTimer: number;
  homeLineIndex: number;
  homeWalkStuckTimer: number;
  houseDoorPos: THREE.Vector3;
  houseYardPos: THREE.Vector3;
  houseYardYaw: number;
  /** Which homeId the rabbit is currently heading to or resting inside (normally own homeId; cheeky 訓覺兔 can trespass!). */
  currentHomeTargetId: string | null;
  currentHomeDoorPos: THREE.Vector3;
  talkingToPlayer: boolean;
  /** True while the player has the Quick Gift Picker open for this rabbit (pauses & faces player). */
  giftingWithPlayer: boolean;
  /** Seconds remaining for the face-to-face gift-received reaction before resuming autonomous wandering. */
  giftReactionTimer: number;
  /** Delayed follow-up celebratory hop timer during gift reaction. */
  giftReactionHopTimer: number;
  photoPoseActive: boolean;
  photoPoseTarget: THREE.Vector3;
  photoPoseYaw: number;
  photoPoseArrived: boolean;
  vehicleTransition: VehicleTransition | null;
  vehicleSafeTimer: number;
  avoidSide: number;
  avoidTimer: number;
  navStuckTimer: number;
}

const SPAWN_POINTS: Array<[number, number, number]> = [
  [0, 0, 2.8],       // 巨B (Barnaby) — default player in the sunny village plaza
  [6.2, 0, -36.5],   // 木咀兔 (Clover) — north playground park near the swings
  [-24.5, 0, -1.2],  // 訓覺兔 (Bluebell) — just stepped outside the West cottage
  [6.6, 0, 10.6],    // 花裙兔 (Maple) — strolling by the village pond pier
  [17.0, 0, -14.0],  // 白雪雪兔 (Plum) — outside the NE storybook cottage
  [-2.2, 0, -44.2],  // 蠢蠢 (Willow) — north playground park clearing
  [-1.5, 0, 2.2],    // 吊頸兔 (Bean) — tiny buddy beside Giant B in the plaza
  [-5.5, 0, -35.5],  // 大B 2 號 (Peachy) — north playground park near the slide
  [-11.8, 0, 13.4],  // Say my name (Chloe) — cozy SW BBQ campfire area
  [19.3, 0, -0.55],  // 婚B (Bride) — right in front of the Wedding Chapel floral arch
  [19.3, 0, 0.55],   // 結B (Groom) — right beside Bride in front of the Wedding Chapel floral arch
  [-17.6, 0, -14.4], // 白色粗腳兔 — sparring outside the NW Boxing Gym
  [-16.2, 0, -15.6], // 啡色粗腳兔 — right beside twin outside the Boxing Gym
  [-6.8, 0, 10.2],   // ROSE (Shaggy) — hanging out by the SW BBQ campfire
  [2.4, 0, 1.4],     // 大B (Heartie) — sunny village plaza
  [16.8, 0, 14.8],   // 黑裙兔 (Velvet) — outside the SE storybook cottage
  [13.8, 0, 8.6],    // 手袋兔 (Poppy) — sightseeing on the NE pond bank
];

export function createRabbitFamily(scene: THREE.Scene): RabbitActor[] {
  const actors: RabbitActor[] = RABBIT_FAMILY_CONFIGS.map((config, idx) => {
    const doll = new RabbitDoll(config);
    const dialogueCloud = new DialogueCloud(
      config.id,
      config.id === 'aiba' ? config.bowColor : config.shirtColor,
      config.scale ?? 1,
      config.seed ?? idx + 1
    );
    dialogueCloud.bindLyingDownGetter(() => doll.isLyingDown());
    doll.root.add(dialogueCloud.sprite);

    const staysAtChristmasStall = config.id === 'noel';
    const staysAtClothingStall = config.id === 'chloe';
    const staysAtHome = staysAtChristmasStall || staysAtClothingStall;
    const clothingSellerSpot = staysAtClothingStall ? getClothingStallSellerSpot() : null;
    const [x, , z] = staysAtChristmasStall
      ? [
          CHRISTMAS_STALL.x + Math.sin(CHRISTMAS_STALL.rotY) * 1.45,
          0,
          CHRISTMAS_STALL.z + Math.cos(CHRISTMAS_STALL.rotY) * 1.45,
        ]
      : clothingSellerSpot
        ? [clothingSellerSpot.x, 0, clothingSellerSpot.z]
        : config.id === 'haohao'
          ? [BUILDING_256_CENTER.x + 4.96, 0, BUILDING_256_CENTER.z - 6.8]
          : config.id === 'gege'
            ? [2.2, 0, -37.2]
            : config.id === 'aiba'
              ? [3.6, 0, -4.5]
              : SPAWN_POINTS[idx] ?? [idx * 2, 0, 0];
    const y = getTerrainHeight(x, z);
    doll.root.position.set(x, y, z);
    doll.root.rotation.y = staysAtChristmasStall
      ? CHRISTMAS_STALL.rotY
      : staysAtClothingStall
        ? CLOTHING_STALL.rotY
        : config.id === 'bride' || config.id === 'groom'
          ? -Math.PI / 2
          : idx * 1.1;
    scene.add(doll.root);

    return {
      doll,
      dialogueCloud,
      homePos: new THREE.Vector3(x, y, z),
      staysAtHome,
      velocity: new THREE.Vector3(),
      verticalVelocity: 0,
      isGrounded: true,
      wanderTarget: new THREE.Vector3(x, y, z),
      pauseTimer: 1.5 + idx * 0.9,
      hopCooldown: 3 + idx * 1.7,
      interactionMode: 'none',
      partner: null,
      interactionTimer: 0,
      interactionCooldown: 1.5 + (idx % 3) * 1.1,
      bbqState: 'none',
      bbqSpotTarget: new THREE.Vector3(),
      bbqSeatIndex: -1,
      bbqTimer: 0,
      bbqEatDuration: 0,
      bbqCooldown: 2.5 + idx * 2.2,
      bbqFood: null,
      bbqFishColor: null,
      bbqFishLabel: null,
      bbqRoastElapsed: 0,
      pendingFishBbq: false,
      snackEatTimer: 0,
      snackEatDuration: 0,
      snackEatIsDrink: false,
      walkTreatKind: null,
      walkTreatTimer: 0,
      walkTreatDuration: 0,
      walkTreatFlavorIdx: idx % 3,
      iceCreamFaceTimer: 0,
      iceCreamFaceFlavorIdx: 0,
      iceCreamPrankTarget: null,
      iceCreamPrankTimer: 0,
      iceCreamPrankCooldown: 8 + Math.random() * 14,
      treatShopState: 'none',
      treatShopTarget: new THREE.Vector3(),
      treatShopYaw: 0,
      treatShopTimer: 0,
      treatShopCooldown: idx % 3 === 0 ? 1.5 + idx * 0.4 : 5.5 + idx * 1.3,
      treatShopJustBought: null,
      plazaBenchState: 'none',
      plazaBenchSeatIndex: -1,
      plazaBenchTimer: 0,
      plazaBenchCooldown: config.id === 'bluebell' ? 4.5 : 8.5 + idx * 2.1,
      plazaBenchInvited: false,
      parkState: 'none',
      parkSpotKind: 'trampoline',
      parkSpotTarget: new THREE.Vector3(),
      parkSeatObject: null,
      parkSpotIndex: -1,
      parkTimer: 0,
      parkCooldown: idx % 3 === 1 ? 1.5 + idx * 0.6 : 6.0 + idx * 1.8,
      parkInvited: false,
      pondState: 'none',
      pondSpotTarget: new THREE.Vector3(),
      pondSpotIndex: -1,
      pondTimer: 0,
      pondCooldown: idx % 5 === 2 ? 3.5 + idx * 0.8 : 11 + idx * 2.4,
      pondBiteTimer: 0,
      pondDidCatch: false,
      pondFeedTossTimer: 0,
      birdPeckedTimer: 0,
      mulledWineState: 'none',
      mulledWineSpotTarget: new THREE.Vector3(),
      mulledWineSpotIndex: -1,
      mulledWineTimer: 0,
      mulledWineCooldown: idx % 5 === 1 ? 1.8 + idx * 0.45 : 7.5 + idx * 1.9,
      mulledWineInvited: false,
      noelPourTimer: 0,
      noelPourTargetPos: null,
      clothingStallState: staysAtClothingStall ? 'selling' : 'none',
      clothingStallSpotTarget: clothingSellerSpot ? clothingSellerSpot.clone() : new THREE.Vector3(),
      clothingStallSpotIndex: -1,
      clothingStallTimer: staysAtClothingStall ? 999999 : 0,
      clothingStallLineTimer: staysAtClothingStall ? 2.8 : 0,
      clothingStallCooldown: 6 + idx * 1.6,
      clothingStallServingPlayer: false,
      clothingStallServingLeung: false,
      clothingTryOnOutfitId: null,
      clothingTryOnSwapTimer: 0,
      clothingTryOnCount: 0,
      clothingShoppingBagTimer: 0,
      clothingStallRole: 'none',
      clothingAdvisorLineTimer: 0,
      clothingTryOnBuddy: null,
      clothingLastAdvisedOutfitId: null,
      seesawBounceY: 0,
      seesawBounceVy: 0,
      slidePhase: 'none',
      slideProgress: 0,
      flyTimer: 0,
      flyCooldown: 4.5 + idx * 3.1,
      flyAltitude: 4.0,
      kungfuPose: 'none',
      kungfuTimer: 0,
      kungfuCooldown: config.id === 'ribbonWhite' ? 2.5 : config.id === 'ribbonTan' ? 4.2 : 999,
      laiseeTimer: 0,
      laiseeCooldown: config.id === 'bride' ? 3.0 : config.id === 'groom' ? 4.8 : 999,
      laiseeTargetPos: null,
      chapelSpot:
        config.id === 'bride' || config.id === 'groom' ? new THREE.Vector3(x, y, z) : null,
      chapelDutyActive: config.id === 'bride' || config.id === 'groom',
      chapelDutyTimer:
        config.id === 'bride' || config.id === 'groom'
          ? 20 + (config.id === 'bride' ? 0 : 2.5) + Math.random() * 4
          : 0,
      chapelPhotoCallTimer: config.id === 'bride' ? 2.0 : config.id === 'groom' ? 4.8 : 0,
      pushTimer: 0,
      knockedDownTimer: 0,
      knockVelocity: new THREE.Vector3(),
      dizzy: 0,
      dizzyLineStage: 0,
      inRingMatch: false,
      ringState: 'none',
      ringCornerPos: new THREE.Vector3(),
      ringEntryPos: new THREE.Vector3(),
      ringAnimProgress: 0,
      ringAnimStartPos: new THREE.Vector3(),
      isNpcDriving: false,
      isNpcBiking: false,
      isOnBus: false,
      isOnFerrisWheel: false,
      isOnHotAirBalloon: false,
      isOnBoatTrip: false,
      isPlayingSnowPiano: false,
      get isOnOutdoorRide() {
        return (
          this.isOnFerrisWheel ||
          this.isOnHotAirBalloon ||
          this.isOnBoatTrip ||
          this.isPlayingSnowPiano
        );
      },
      isRepairingLamp: false,
      isLaunchingFireworks: false,
      isReplacingBbqFood: false,
      isInStallEvent: false,
      isInCatwalkEvent: false,
      isInFounderPatrolEvent: false,
      isInDojoRaidEvent: false,
      isInBandShowEvent: false,
      isInLeungKickEvent: false,
      isInHomeGathering: false,
      isOnPicnic: false,
      indoorRoom: null,
      isWalkingToIndoorDoor: false,
      homeRoutine: 'out',
      homeRoutineTimer: 22 + idx * 5.2 + Math.random() * 14,
      homeActivityMode: config.id === 'bluebell' ? 'rest' : 'hobby',
      homeLineTimer: 2.5 + (idx % 4) * 1.1,
      homeLineIndex: idx % 3,
      homeWalkStuckTimer: 0,
      houseDoorPos: new THREE.Vector3(x, y, z),
      houseYardPos: new THREE.Vector3(x, y, z),
      houseYardYaw: 0,
      currentHomeTargetId: null,
      currentHomeDoorPos: new THREE.Vector3(x, y, z),
      talkingToPlayer: false,
      giftingWithPlayer: false,
      giftReactionTimer: 0,
      giftReactionHopTimer: 0,
      photoPoseActive: false,
      photoPoseTarget: new THREE.Vector3(),
      photoPoseYaw: 0,
      photoPoseArrived: false,
      vehicleTransition: null,
      vehicleSafeTimer: 0,
      avoidSide: 0,
      avoidTimer: 0,
      navStuckTimer: 0,
    };
  });

  // Start 2 strolling plaza bunnies right away with fresh ice cream & boba so the village
  // immediately showcases bunnies walking around eating soft-serve & sipping bubble tea!
  const starterTreats: Array<{ id: string; kind: WalkTreatKind; flavor: number; duration: number }> = [
    { id: 'bean', kind: 'iceCream', flavor: 0, duration: 54 },
    { id: 'maple', kind: 'boba', flavor: 0, duration: 58 },
  ];
  for (const starter of starterTreats) {
    const actor = actors.find((a) => a.doll.config.id === starter.id && !a.staysAtHome);
    if (actor) {
      startRabbitWalkTreat(actor, starter.kind, starter.duration, starter.flavor);
      actor.pauseTimer = 0;
      actor.wanderTarget.set(
        (Math.random() - 0.5) * 16,
        0,
        (Math.random() - 0.5) * 16
      );
    }
  }
  return actors;
}

const NPC_BBQ_FOODS: BbqFoodId[] = ['marshmallow', 'sausage', 'corn', 'carrot', 'sweetPotato'];

const boundHomeDoorsByHomeId = new Map<string, { pos: THREE.Vector3; rotY: number }>();

export const HOME_TRESPASS_LINES = {
  'zh-TW': {
    bluebellSneakLines: [
      '太眼瞓行唔返自己屋企啦… 借隔離屋張床偷訓一陣先… 🤫💤',
      '前面間屋張床好似好軟… 靜雞雞入去偷訓陣應該冇人知掛… 🤫🛏️',
      '哈欠… 行唔郁啦，潛入隔離屋偷蓋佢張被訓一覺先… 💤',
    ],
    bluebellInsideTrespassLines: [
      'zZz… 隔離屋張床同張被都好軟熟喎… 🤫💤',
      '呼嚕嚕… 希望屋主未咁快返嚟啦… 🛏️💤',
      '唔小心喺人哋屋企訓著咗… 反正暖笠笠訓多五分鐘先… 💤',
    ],
    ownerScoldLines: [
      '喂！！呢張係我張床嚟㗎！！你點解訓咗喺我張床度？！即刻出去！！😠🛏️',
      '咦？！點解我張床多咗隻兔仔嘅？！唔准偷訓我張床，走呀！！😠💢',
      '抓到正！！竟然敢潛入我屋企蓋我張被訓覺？！出去出去！！😤🏠',
    ],
    ownerKickBluebellLines: [
      '訓覺兔！！你又偷走入嚟訓我張床？！即刻同我起身出去！！😠🛏️',
      '喂！訓覺兔！自己有雲朵屋唔返去訓，走嚟霸我張床？！出去！！😤💢',
      '又係你呀訓覺兔！！快啲返自己屋企張床訓啦！！😠🏠',
    ],
    intruderFleeLines: [
      '嗚哇屋主返咗嚟！！對唔住對唔住我即刻走！！💦🏃',
      '哎呀俾屋主捉到添！！借張床訓陣啫嘛唔好咁嬲啦！！😱💨',
      '救命呀俾屋主趕出嚟啦！！返自己屋企訓算囉… 💦🛏️',
    ],
    playerSneakStatus: '靜雞雞偷訓緊人哋屋企張床… 希望屋主唔會返嚟發現… 🤫💤',
    kickIntruderBtnPrefix: '按 E 趕走偷訓嘅 ',
    kickIntruderBtnSuffix: '！😠',
  },
  en: {
    bluebellSneakLines: [
      "Too sleepy to walk home… sneaking into a neighbor's bed for a quick nap… 🤫💤",
      "That neighbor's bed looks super soft… nobody will notice a tiny nap… 🤫🛏️",
      'Yawn… legs stopped working… borrowing the bed next door for five minutes… 💤',
    ],
    bluebellInsideTrespassLines: [
      "zZz… the neighbor's blanket is surprisingly cozy… 🤫💤",
      'Snore… hope the homeowner stays out a little longer… 🛏️💤',
      "Oops, fell asleep in someone else's bed… five more minutes… 💤",
    ],
    ownerScoldLines: [
      "Hey!! That's MY bed!! What are you doing under my blanket?! Out now!! 😠🛏️",
      'Wait a second!! Who is sleeping in my bed?! Shoo, get out!! 😠💢',
      'Caught red-handed!! Sneaking into my house to steal a nap?! Out you go!! 😤🏠',
    ],
    ownerKickBluebellLines: [
      'Sleepy Bunny!! You snuck into my bed AGAIN?! Out you go right now!! 😠🛏️',
      'Hey Sleepy! You have your own cloud bed — stop hogging mine!! Out!! 😤💢',
      'Sleepy Bunny, off my bed! Go sleep in your own cottage!! 😠🏠',
    ],
    intruderFleeLines: [
      'Whoa, the homeowner is back!! Sorry sorry, running out right now!! 💦🏃',
      'Yikes, busted!! Just borrowing a quick nap, please don’t be mad!! 😱💨',
      'Eek, kicked out!! Fine, I’ll go sleep in my own bed… 💦🛏️',
    ],
    playerSneakStatus: "Sneaking a cheeky nap in someone else's bed… hope the owner doesn't catch you! 🤫💤",
    kickIntruderBtnPrefix: 'Press E — Shoo ',
    kickIntruderBtnSuffix: ' Off Your Bed! 😠',
  },
} as const;

export function clearHomeActivityProps(actor: RabbitActor): void {
  actor.doll.setMulledWineVisible(false);
  actor.doll.setCookingSpatulaVisible(false);
  actor.doll.setWrenchVisible(false);
  actor.doll.setSmoking(false);
  actor.doll.setSleepBlanketStyle(null);
  actor.doll.setTryOnOutfit(null);
}

export function isRabbitAtHome(actor: RabbitActor): boolean {
  return actor.homeRoutine === 'atHomeInside' || actor.homeRoutine === 'atHomeYard';
}

export function isRabbitInsideHome(actor: RabbitActor): boolean {
  return actor.homeRoutine === 'atHomeInside';
}

export function cancelRabbitHomeRoutine(actor: RabbitActor, placeAtDoor = true): void {
  if (actor.homeRoutine === 'out') return;
  const wasInside = actor.homeRoutine === 'atHomeInside';
  const exitDoor = actor.currentHomeDoorPos.clone();
  actor.homeRoutine = 'out';
  actor.currentHomeTargetId = null;
  if (actor.indoorRoom === 'rabbitHome') {
    actor.indoorRoom = null;
  }
  actor.isWalkingToIndoorDoor = false;
  actor.homeWalkStuckTimer = 0;
  clearHomeActivityProps(actor);
  const spec = RABBIT_HOME_SPEC_BY_ID[actor.doll.config.id];
  const bias = spec?.homebodyBias ?? 0.55;
  actor.homeRoutineTimer =
    actor.doll.config.id === 'chloe'
      ? 220 + Math.random() * 100
      : 36 + (1 - bias) * 44 + Math.random() * 20;
  if (wasInside) {
    actor.doll.root.visible = true;
    if (placeAtDoor) {
      actor.doll.root.position.copy(exitDoor);
      actor.doll.root.position.y = getTerrainHeight(exitDoor.x, exitDoor.z);
    }
  }
}

export function bindRabbitHomes(
  rabbits: RabbitActor[],
  homes: Map<
    string,
    {
      doorSpot: { pos: THREE.Vector3; rotY: number };
      yardRestPos: THREE.Vector3;
      yardRestYaw: number;
      yardRestSpots?: Array<{ pos: THREE.Vector3; yaw: number }>;
    }
  >,
  activeIndex = 0
): void {
  boundHomeDoorsByHomeId.clear();
  for (const spec of RABBIT_HOME_SPECS) {
    const h = homes.get(spec.homeId);
    if (h) {
      boundHomeDoorsByHomeId.set(spec.homeId, {
        pos: h.doorSpot.pos.clone(),
        rotY: h.doorSpot.rotY,
      });
    }
  }

  rabbits.forEach((actor, idx) => {
    const id = actor.doll.config.id;
    const rec = homes.get(id);
    if (!rec) return;
    const spec = RABBIT_HOME_SPEC_BY_ID[id];
    const ownerSlot = spec ? Math.max(0, spec.ownerIds.indexOf(id)) : 0;
    const yardSlot =
      rec.yardRestSpots && rec.yardRestSpots.length > 0
        ? rec.yardRestSpots[ownerSlot % rec.yardRestSpots.length]
        : { pos: rec.yardRestPos, yaw: rec.yardRestYaw };
    actor.houseDoorPos.copy(rec.doorSpot.pos);
    actor.currentHomeDoorPos.copy(rec.doorSpot.pos);
    actor.houseYardPos.copy(yardSlot.pos);
    actor.houseYardYaw = yardSlot.yaw;

    const bias = spec?.homebodyBias ?? 0.55;
    if (idx !== activeIndex && spec?.startHomeMode === 'inside') {
      actor.homeRoutine = 'atHomeInside';
      actor.currentHomeTargetId = spec.homeId;
      actor.indoorRoom = 'rabbitHome';
      actor.isWalkingToIndoorDoor = false;
      actor.homeActivityMode = id === 'bluebell' ? 'rest' : 'hobby';
      actor.homeRoutineTimer = 38 + bias * 36 + Math.random() * 18;
      actor.doll.root.position.copy(actor.houseDoorPos);
      actor.doll.root.visible = false;
    } else if (idx !== activeIndex && spec?.startHomeMode === 'yard') {
      actor.homeRoutine = 'atHomeYard';
      actor.currentHomeTargetId = spec.homeId;
      actor.homeActivityMode = 'hobby';
      actor.homeRoutineTimer = 28 + bias * 28 + Math.random() * 16;
      const ownerProf = getRabbitHomeOwnerProfile(spec, id);
      const yardAnim = ownerProf?.yardAnim ?? 'sitting';
      const yardSeated = yardAnim === 'sitting' || yardAnim === 'typing' || yardAnim === 'eating';
      actor.doll.root.position.set(
        actor.houseYardPos.x,
        actor.houseYardPos.y - (yardSeated ? actor.doll.getSeatedRootOffset() : 0),
        actor.houseYardPos.z
      );
      actor.doll.root.rotation.set(0, actor.houseYardYaw, 0);
    } else {
      actor.homeRoutine = 'out';
      actor.currentHomeTargetId = null;
      actor.homeRoutineTimer =
        id === 'chloe'
          ? 200 + Math.random() * 80
          : 18 + (1 - bias) * 38 + idx * 2.8 + Math.random() * 16;
    }
  });
}

export function applyHomeActivityAnimation(
  actor: RabbitActor,
  anim: RabbitHomeActivityAnim,
  dt: number,
  elapsed: number,
  seatedOverride?: boolean
): void {
  actor.doll.setMulledWineVisible(anim === 'mulledWine');
  actor.doll.setCookingSpatulaVisible(anim === 'cooking');
  actor.doll.setWrenchVisible(anim === 'repairing');
  actor.doll.setSmoking(anim === 'smoking');

  const kungfuCycle = (elapsed * 1.15) % 3;
  const kungfu: KungFuPose =
    anim === 'kungfuKick'
      ? kungfuCycle < 1.1
        ? 'kick'
        : kungfuCycle < 2.0
          ? 'flyingKick'
          : 'stance'
      : anim === 'kungfuPunch'
        ? kungfuCycle < 1.7
          ? 'punch'
          : 'stance'
        : 'none';

  actor.doll.updateAnimation({
    dt,
    elapsed,
    speed: 0,
    maxSpeed: 3.5,
    verticalVelocity: 0,
    isGrounded: true,
    justLanded: false,
    sleeping: anim === 'sleeping',
    sitting:
      seatedOverride !== undefined
        ? seatedOverride && anim !== 'sleeping'
        : anim === 'sitting' || anim === 'typing' || anim === 'eating',
    typing: anim === 'typing',
    cooking: anim === 'cooking',
    eating: anim === 'eating',
    kungfu,
    catwalk: anim === 'pose' ? 'pose' : 'none',
    laisee: anim === 'laisee',
    smoking: anim === 'smoking',
    drinkingMulledWine: anim === 'mulledWine',
    repairing: anim === 'repairing',
    tidying: anim === 'tidying',
    takingPhoto: anim === 'photo',
    expression: anim === 'sleeping' ? 'sleepy' : anim === 'smoking' ? 'neutral' : 'happy',
  });
}

export function startRabbitWalkTreat(
  actor: RabbitActor,
  kind: WalkTreatKind,
  duration = 26,
  flavorIdx?: number
): void {
  cancelRabbitSnackEat(actor);
  const chosenFlavor = flavorIdx ?? Math.floor(Math.random() * 3);
  actor.walkTreatKind = kind;
  actor.walkTreatTimer = duration;
  actor.walkTreatDuration = duration;
  actor.walkTreatFlavorIdx = chosenFlavor;
  actor.doll.setWalkTreat(kind, chosenFlavor);
}

export function cancelRabbitWalkTreat(actor: RabbitActor): void {
  actor.iceCreamPrankTarget = null;
  actor.iceCreamPrankTimer = 0;
  if (actor.walkTreatKind === null && actor.walkTreatTimer <= 0) return;
  actor.walkTreatKind = null;
  actor.walkTreatTimer = 0;
  actor.walkTreatDuration = 0;
  actor.doll.setWalkTreat(null);
}

export function cancelNpcTreatShop(actor: RabbitActor): void {
  if (actor.treatShopState !== 'none') {
    actor.treatShopState = 'none';
    actor.treatShopTimer = 0;
    actor.treatShopCooldown = 16 + Math.random() * 14;
  }
}

export function startRabbitSnackEat(
  actor: RabbitActor,
  itemId: string,
  duration = 3.8,
  fishColor?: string | null
): void {
  if (itemId === 'food_bubble_tea' || itemId === 'food_ice_cream') {
    const kind: WalkTreatKind = itemId === 'food_bubble_tea' ? 'boba' : 'iceCream';
    startRabbitWalkTreat(actor, kind, Math.max(duration, 24));
    return;
  }
  cancelRabbitWalkTreat(actor);
  const isDrink = itemId === 'food_mulled_wine';
  actor.snackEatTimer = duration;
  actor.snackEatDuration = duration;
  actor.snackEatIsDrink = isDrink;
  if (isDrink) {
    actor.doll.setEatingSnack(null);
    actor.doll.setMulledWineVisible(true);
  } else {
    actor.doll.setEatingSnack(itemId, fishColor);
  }
}

export function cancelRabbitSnackEat(actor: RabbitActor): void {
  if (actor.snackEatTimer <= 0 && !actor.snackEatIsDrink) return;
  if (actor.snackEatIsDrink) {
    actor.doll.setMulledWineVisible(false);
  }
  actor.snackEatTimer = 0;
  actor.snackEatDuration = 0;
  actor.snackEatIsDrink = false;
  actor.doll.setEatingSnack(null);
}

export function cancelNpcBbq(actor: RabbitActor): void {
  if (actor.bbqState !== 'none' || actor.pendingFishBbq || actor.bbqFood !== null) {
    actor.bbqState = 'none';
    actor.bbqSeatIndex = -1;
    actor.bbqTimer = 0;
    actor.bbqEatDuration = 0;
    actor.bbqCooldown = 14 + Math.random() * 10;
    actor.bbqFood = null;
    actor.bbqFishColor = null;
    actor.bbqFishLabel = null;
    actor.bbqRoastElapsed = 0;
    actor.pendingFishBbq = false;
    actor.doll.setRoastingFood(null);
    actor.doll.setRoastDoneness(0);
    actor.doll.setCarriedFishColor(null);
  }
}

export function cancelNpcPark(actor: RabbitActor): void {
  if (actor.parkState !== 'none') {
    if (actor.parkSpotKind === 'swing' || actor.parkSpotKind === 'seesaw') {
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(actor.doll.root.quaternion);
      const uprightYaw = Math.hypot(fwd.x, fwd.z) > 0.05 ? Math.atan2(fwd.x, fwd.z) : 0;
      actor.doll.root.rotation.set(0, uprightYaw, 0);
    }
    actor.seesawBounceY = 0;
    actor.seesawBounceVy = 0;
    actor.parkInvited = false;
    actor.parkState = 'none';
    actor.parkSpotIndex = -1;
    actor.parkSeatObject = null;
    actor.parkTimer = 0;
    actor.slidePhase = 'none';
    actor.slideProgress = 0;
    actor.parkCooldown = 12 + Math.random() * 12;
  }
}

export function cancelNpcPond(actor: RabbitActor): void {
  if (actor.pondState !== 'none') {
    actor.pondState = 'none';
    actor.pondSpotIndex = -1;
    actor.pondTimer = 0;
    actor.pondBiteTimer = 0;
    actor.pondDidCatch = false;
    actor.pondFeedTossTimer = 0;
    actor.pondCooldown = 16 + Math.random() * 14;
    actor.doll.setFishingRodVisible(false);
    actor.doll.setCaughtFishColor(null);
  }
  if (actor.pendingFishBbq) {
    actor.pendingFishBbq = false;
    actor.bbqFishColor = null;
    actor.bbqFishLabel = null;
    actor.doll.setCarriedFishColor(null);
  }
}

export function cancelNpcMulledWine(actor: RabbitActor): void {
  if (actor.mulledWineState !== 'none') {
    actor.mulledWineState = 'none';
    actor.mulledWineSpotIndex = -1;
    actor.mulledWineTimer = 0;
    actor.mulledWineInvited = false;
    actor.mulledWineCooldown = 14 + Math.random() * 14;
    actor.doll.setMulledWineVisible(false);
  }
}

export function cancelNpcClothingStall(actor: RabbitActor): void {
  if (actor.clothingTryOnOutfitId !== null) {
    actor.clothingTryOnOutfitId = null;
    actor.doll.setTryOnOutfit(null);
  }
  actor.clothingTryOnSwapTimer = 0;
  actor.clothingTryOnCount = 0;
  actor.clothingStallRole = 'none';
  actor.clothingAdvisorLineTimer = 0;
  actor.clothingTryOnBuddy = null;
  actor.clothingLastAdvisedOutfitId = null;
  if (actor.clothingStallState !== 'none') {
    actor.clothingStallState = 'none';
    actor.clothingStallSpotIndex = -1;
    actor.clothingStallTimer = 0;
    actor.clothingStallLineTimer = 0;
    actor.clothingStallCooldown = 14 + Math.random() * 14;
    actor.clothingStallServingPlayer = false;
    actor.clothingStallServingLeung = false;
  }
}

export function cancelNpcPlazaBench(
  actor: RabbitActor,
  standPos?: THREE.Vector3,
  faceYaw?: number
): void {
  if (actor.plazaBenchState !== 'none') {
    const wasOnBench =
      actor.plazaBenchState === 'sitting' || actor.plazaBenchState === 'sleeping';
    actor.plazaBenchState = 'none';
    actor.plazaBenchSeatIndex = -1;
    actor.plazaBenchTimer = 0;
    actor.plazaBenchInvited = false;
    actor.plazaBenchCooldown =
      actor.doll.config.id === 'bluebell'
        ? 14 + Math.random() * 10
        : 18 + Math.random() * 14;
    if (wasOnBench && standPos) {
      actor.doll.root.position.copy(standPos);
      actor.doll.root.position.y = getTerrainHeight(standPos.x, standPos.z);
      if (faceYaw !== undefined) {
        actor.doll.root.rotation.set(0, faceYaw, 0);
      }
    }
  }
}

/**
 * Derives the current physical mount state for a RabbitActor from its runtime flags.
 */
export function getRabbitMountState(actor: RabbitActor): MountState {
  if (actor.isOnHotAirBalloon || actor.isOnFerrisWheel) return 'air';
  if (actor.isOnBoatTrip) return 'water';
  if (actor.isNpcDriving || actor.isNpcBiking || actor.isOnBus) return 'vehicle';
  if (actor.indoorRoom !== null || actor.homeRoutine === 'atHomeInside') return 'indoor';
  if (
    actor.plazaBenchState === 'sitting' ||
    actor.plazaBenchState === 'sleeping' ||
    actor.parkState === 'playing' ||
    actor.bbqState === 'roasting' ||
    actor.bbqState === 'eating' ||
    actor.isPlayingSnowPiano ||
    actor.isOnPicnic
  ) {
    return 'seat';
  }
  return 'ground';
}

/**
 * Unified teardown of all autonomous outdoor NPC leisure activities on `actor`.
 * Replaces repeated 6-7 line `cancelNpc*` blocks across world events and routines.
 */
export function cancelAllNpcOutdoorActivities(
  actor: RabbitActor,
  options?: {
    benchStandPos?: THREE.Vector3;
    benchFaceYaw?: number;
    gracefulRingExit?: boolean;
    cancelHomeRoutine?: boolean;
    placeAtHomeDoor?: boolean;
  }
): void {
  if (options?.cancelHomeRoutine) {
    cancelRabbitHomeRoutine(actor, options.placeAtHomeDoor ?? true);
  }
  cancelNpcBbq(actor);
  cancelNpcPark(actor);
  cancelNpcPond(actor);
  cancelNpcMulledWine(actor);
  cancelNpcClothingStall(actor);
  cancelNpcTreatShop(actor);
  cancelNpcPlazaBench(actor, options?.benchStandPos, options?.benchFaceYaw);
  clearInteraction(actor, options?.gracefulRingExit ?? true);
}

/**
 * Returns true if `actor` is currently knocked down, interacting with the player,
 * posing for a photo, or mounted on a vehicle/ride and should abort maintenance routines.
 */
export function isRabbitInterruptedForRoutine(actor: RabbitActor): boolean {
  return (
    actor.knockedDownTimer > 0 ||
    actor.talkingToPlayer ||
    actor.giftingWithPlayer ||
    actor.giftReactionTimer > 0 ||
    actor.photoPoseActive ||
    actor.isNpcDriving ||
    actor.isNpcBiking ||
    actor.isOnBus ||
    actor.isOnOutdoorRide ||
    actor.vehicleTransition !== null
  );
}

/**
 * Shared terrain-gravity grounding step for autonomous rabbit routines.
 */
export function stepRabbitGrounding(actor: RabbitActor, dt: number): boolean {
  const pos = actor.doll.root.position;
  const groundY = getTerrainHeight(pos.x, pos.z);
  let justLanded = false;
  if (!actor.isGrounded || actor.verticalVelocity > 0 || pos.y > groundY + 0.005) {
    actor.verticalVelocity -= 22 * dt;
    pos.y += actor.verticalVelocity * dt;
    if (pos.y <= groundY) {
      pos.y = groundY;
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
      justLanded = true;
    }
  } else {
    pos.y = groundY;
  }
  return justLanded;
}

const CLOTHING_STALL_SELLER_IDS = new Set(['chloe', 'maple', 'velvet']);
let clothingStallNextShiftTimer = 9.0;

export function prepareRabbitForPhoto(
  actor: RabbitActor,
  targetPos: THREE.Vector3,
  faceYaw: number
): void {
  cancelRabbitHomeRoutine(actor, true);
  cancelNpcBbq(actor);
  cancelNpcPark(actor);
  cancelNpcPond(actor);
  cancelNpcMulledWine(actor);
  cancelNpcClothingStall(actor);
  cancelNpcTreatShop(actor);
  cancelRabbitWalkTreat(actor);
  if (actor.interactionMode !== 'none' || actor.inRingMatch) {
    clearInteraction(actor, false);
  }
  actor.inRingMatch = false;
  actor.ringState = 'none';
  actor.flyTimer = 0;
  actor.kungfuPose = 'none';
  actor.kungfuTimer = 0;
  actor.laiseeTimer = 0;
  actor.laiseeTargetPos = null;
  actor.pushTimer = 0;
  actor.knockedDownTimer = 0;
  actor.knockVelocity.set(0, 0, 0);
  actor.velocity.set(0, 0, 0);
  actor.photoPoseActive = true;
  actor.photoPoseTarget.copy(targetPos);
  actor.photoPoseYaw = faceYaw;
  actor.photoPoseArrived = false;
}

export function releaseRabbitFromPhoto(actor: RabbitActor): void {
  if (!actor.photoPoseActive) return;
  actor.photoPoseActive = false;
  actor.photoPoseArrived = false;
  actor.pauseTimer = 0.6 + Math.random() * 1.2;
}

let ringMatchCooldown = 5.0;
let ringMatchNextIsWedding = false;

export function clearInteraction(actor: RabbitActor, gracefulRingExit = true): void {
  const other = actor.partner;
  const wasRingFighting = actor.inRingMatch && (actor.ringState === 'fighting' || actor.ringState === 'climbingIn');
  actor.interactionMode = 'none';
  actor.partner = null;
  actor.interactionTimer = 0;
  actor.interactionCooldown = 7 + Math.random() * 5;
  actor.pauseTimer = 0.2;

  if (actor.inRingMatch) {
    ringMatchCooldown = 16 + Math.random() * 10;
    if (wasRingFighting && gracefulRingExit) {
      // Smoothly hop over the ropes back out to the ringside instead of teleporting!
      actor.ringState = 'climbingOut';
      actor.ringAnimProgress = 0;
      actor.ringAnimStartPos.copy(actor.doll.root.position);
    } else {
      actor.inRingMatch = false;
      actor.ringState = 'none';
    }
  }

  if (other && other.partner === actor) {
    const otherWasFighting = other.inRingMatch && (other.ringState === 'fighting' || other.ringState === 'climbingIn');
    other.interactionMode = 'none';
    other.partner = null;
    other.interactionTimer = 0;
    other.interactionCooldown = 7 + Math.random() * 5;
    other.pauseTimer = 0.2;
    if (other.inRingMatch) {
      if (otherWasFighting) {
        other.ringState = 'climbingOut';
        other.ringAnimProgress = 0;
        other.ringAnimStartPos.copy(other.doll.root.position);
      } else {
        other.inRingMatch = false;
        other.ringState = 'none';
      }
    }
  }
}

let onBluebellHitCallback: ((actor: RabbitActor) => void) | null = null;
let onIceCreamSplatCallback: ((prankster: RabbitActor, victim: RabbitActor) => void) | null = null;

export function setOnBluebellHit(cb: (actor: RabbitActor) => void): void {
  onBluebellHitCallback = cb;
}

export function setOnIceCreamSplat(cb: (prankster: RabbitActor, victim: RabbitActor) => void): void {
  onIceCreamSplatCallback = cb;
}

/** Naughty / mischievous village rabbits who occasionally smash their ice cream onto another bunny's face! */
const NAUGHTY_ICE_CREAM_PRANKSTERS = new Set([
  'bluebell', // 訓覺兔
  'gege', // 哥哥兔
  'willow', // 蠢蠢
  'barnaby', // 巨B
  'ribbonWhite', // 白色粗腳兔
  'ribbonTan', // 啡色粗腳兔
  'peachy', // 大B 2 號
]);

const ICE_CREAM_SPLAT_LINES: Record<'zh-TW' | 'en', Array<[string, string]>> = {
  'zh-TW': [
    ['嘿嘿～免費請你敷個「雪糕面膜」！拍！！🍦😈', '哇！！邊個將支雪糕拍落我塊面度呀！！🍦😭'],
    ['睇招！特大號軟雪糕直擊塊面！哈哈～ 🍦😂', '喂呀！！連個脆筒都倒轉黐喺我塊面度啦！！😤🍦'],
    ['幫你降下溫～雪糕拍面大作戰成功！快閃～ 🍦💨😈', '好凍好黐立立呀！！你企喺度唔好走！！🤬🍦'],
    ['嘻嘻！你塊面爭啲朱古力針同櫻桃呀～拍！🍒🍦', '救命呀！我成臉都係軟雪糕睇唔到路啦！！😵🍦'],
    ['雪糕突襲！！嘿嘿中正紅心！😈🍦', '哎呀我剛洗完面㗎！！啲忌廉滴緊落嚟啦！！😱🍦'],
  ],
  en: [
    ['Hehe~ Free soft-serve facial! SPLAT!! 🍦😈', 'WHOA!! Who just smashed an ice cream cone on my face?! 🍦😭'],
    ['Incoming!! Deluxe swirl right to the snout! Haha~ 🍦😂', 'HEY!! The waffle cone is literally stuck upside-down on my face!! 😤🍦'],
    ['Cool down~ Ice-cream face-splat mission accomplished! Run!! 🍦💨😈', 'Brrr it’s freezing and sticky!! Get back here!! 🤬🍦'],
    ['Teehee! Your face needed sprinkles and a cherry—SPLAT! 🍒🍦', 'Help!! My whole face is covered in soft-serve, I can’t see!! 😵🍦'],
    ['Surprise ice-cream ambush!! Bullseye!! 😈🍦', 'Ack!! I just washed my fur and now cream is dripping everywhere!! 😱🍦'],
  ],
};

let iceCreamPrankGlobalCooldown = 10;

/**
 * Triggers a hilarious ice-cream face splat: `prankster` smashes their held soft-serve cone
 * straight onto `victim`'s face, leaving melting cream, sprinkles & an upside-down cone stuck on them!
 */
export function triggerIceCreamFaceSplat(prankster: RabbitActor, victim: RabbitActor): boolean {
  if (prankster.walkTreatKind !== 'iceCream') return false;
  if (victim.clothingStallServingPlayer || victim.clothingStallServingLeung) return false;
  if (victim.homeRoutine !== 'out' || victim.indoorRoom !== null) return false;

  const flavorIdx = prankster.walkTreatFlavorIdx;
  cancelRabbitWalkTreat(prankster);

  cancelNpcBbq(victim);
  cancelNpcPond(victim);
  cancelNpcMulledWine(victim);
  cancelNpcClothingStall(victim);
  if (victim.interactionMode !== 'none') clearInteraction(victim);

  const dx = victim.doll.root.position.x - prankster.doll.root.position.x;
  const dz = victim.doll.root.position.z - prankster.doll.root.position.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));
  const nx = dx / dist;
  const nz = dz / dist;

  // Prankster lunges arm forward, laughs, then mischievously bolts away!
  prankster.doll.root.rotation.y = Math.atan2(nx, nz);
  prankster.pushTimer = 0.72;
  prankster.iceCreamPrankTarget = null;
  prankster.iceCreamPrankTimer = 0;
  prankster.iceCreamPrankCooldown = 34 + Math.random() * 24;
  prankster.interactionCooldown = 7 + Math.random() * 4;
  prankster.wanderTarget.set(
    prankster.doll.root.position.x - nx * 7.5 + (Math.random() - 0.5) * 4,
    0,
    prankster.doll.root.position.z - nz * 7.5 + (Math.random() - 0.5) * 4
  );
  prankster.pauseTimer = 0;

  // Victim gets an upside-down cone + splatted soft-serve stuck to their face & hops back in shock!
  victim.doll.root.rotation.y = Math.atan2(-nx, -nz);
  victim.iceCreamFaceFlavorIdx = flavorIdx;
  victim.iceCreamFaceTimer = 9.0;
  victim.doll.setIceCreamFaceSplat(flavorIdx, 1);
  victim.velocity.set(nx * 2.2, 0, nz * 2.2);
  if (victim.isGrounded) {
    victim.verticalVelocity = 3.1;
    victim.isGrounded = false;
  }
  victim.interactionCooldown = 9 + Math.random() * 4;

  const lines = ICE_CREAM_SPLAT_LINES[getLocale()];
  const [prankLine, victimLine] = lines[Math.floor(Math.random() * lines.length)];
  prankster.dialogueCloud.showTemporaryLine(prankLine, 3.6);
  victim.dialogueCloud.showTemporaryLine(victimLine, 4.4);

  iceCreamPrankGlobalCooldown = 18 + Math.random() * 12;
  onIceCreamSplatCallback?.(prankster, victim);
  return true;
}

/** Triggers a playful shove from `pusher` knocking `victim` flat onto the grass! */
export function triggerBunnyShove(pusher: RabbitActor, victim: RabbitActor): void {
  if (victim.clothingStallServingPlayer || victim.clothingStallServingLeung) return;
  if (victim.homeRoutine !== 'out') return;
  cancelNpcBbq(victim);
  cancelNpcPond(victim);
  cancelNpcMulledWine(victim);
  cancelNpcClothingStall(victim);
  if (victim.interactionMode !== 'none') clearInteraction(victim);

  const dx = victim.doll.root.position.x - pusher.doll.root.position.x;
  const dz = victim.doll.root.position.z - pusher.doll.root.position.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));
  const nx = dx / dist;
  const nz = dz / dist;

  pusher.doll.root.rotation.y = Math.atan2(nx, nz);
  pusher.pushTimer = 0.72;
  pusher.interactionCooldown = 7 + Math.random() * 4;

  victim.doll.root.rotation.y = Math.atan2(-nx, -nz);
  victim.knockedDownTimer = 3.6;
  victim.knockVelocity.set(nx * 5.8, 0, nz * 5.8);
  victim.verticalVelocity = 4.2;
  victim.isGrounded = false;
  victim.interactionCooldown = 8 + Math.random() * 4;

  const tr = t();
  const [pushLine, fallLine] = tr.pushLines[Math.floor(Math.random() * tr.pushLines.length)];
  pusher.dialogueCloud.showTemporaryLine(pushLine, 2.8);
  victim.dialogueCloud.showTemporaryLine(fallLine, 1.4);

  if (victim.doll.config.id === 'bluebell') {
    onBluebellHitCallback?.(victim);
  }
}

/**
 * Soft plushie-to-plushie collision so bunnies don't clip through each other.
 * Automatically skips bunnies that are hugging, seated/driving/biking, or jumping overhead.
 */
export function resolveRabbitCollisions(
  rabbits: RabbitActor[],
  activeIndex: number,
  playerInVehicle: boolean,
  playerRoasting: boolean
): void {
  for (let i = 0; i < rabbits.length; i++) {
    const a = rabbits[i];
    if (a.indoorRoom !== null && i !== activeIndex) continue;
    const aInVehicle =
      a.isNpcDriving ||
      a.isNpcBiking ||
      a.isOnBus ||
      a.isOnOutdoorRide ||
      a.vehicleTransition?.phase === 'boarding' ||
      a.vehicleTransition?.phase === 'dismounting' ||
      (i === activeIndex && playerInVehicle);
    if (aInVehicle) continue;
    const aSeated =
      (a.staysAtHome && i !== activeIndex) ||
      a.homeRoutine === 'atHomeYard' ||
      a.photoPoseActive ||
      a.bbqState === 'roasting' ||
      a.bbqState === 'eating' ||
      a.plazaBenchState === 'sitting' ||
      a.plazaBenchState === 'sleeping' ||
      a.clothingStallState === 'selling' ||
      (a.parkState === 'playing' && a.parkSeatObject !== null) ||
      (i === activeIndex && playerRoasting);

    for (let j = i + 1; j < rabbits.length; j++) {
      const b = rabbits[j];
      if (b.indoorRoom !== null && j !== activeIndex) continue;
      const bInVehicle =
        b.isNpcDriving ||
        b.isNpcBiking ||
        b.isOnBus ||
        b.isOnOutdoorRide ||
        b.vehicleTransition?.phase === 'boarding' ||
        b.vehicleTransition?.phase === 'dismounting' ||
        (j === activeIndex && playerInVehicle);
      if (bInVehicle) continue;

      // Allow hugging bunnies to cuddle close, and don't shove already-knocked-down bunnies!
      if (a.interactionMode === 'hug' && a.partner === b) continue;
      if (a.knockedDownTimer > 0 || b.knockedDownTimer > 0) continue;
      if (a.isInLeungKickEvent || b.isInLeungKickEvent) continue;

      const posA = a.doll.root.position;
      const posB = b.doll.root.position;

      // Skip if one bunny is jumping or helicopter-flying overhead
      if (Math.abs(posA.y - posB.y) > 1.15) continue;

      const bSeated =
        (b.staysAtHome && j !== activeIndex) ||
        b.homeRoutine === 'atHomeYard' ||
        b.photoPoseActive ||
        b.bbqState === 'roasting' ||
        b.bbqState === 'eating' ||
        b.plazaBenchState === 'sitting' ||
        b.plazaBenchState === 'sleeping' ||
        b.clothingStallState === 'selling' ||
        (b.parkState === 'playing' && b.parkSeatObject !== null) ||
        (j === activeIndex && playerRoasting);
      const rA = 0.4 * (a.doll.config.scale ?? 1);
      const rB = 0.4 * (b.doll.config.scale ?? 1);
      const minDist = rA + rB;

      const dx = posB.x - posA.x;
      const dz = posB.z - posA.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist && distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const overlap = (minDist - dist) * 0.72; // soft plushy push-apart
        const nx = dx / dist;
        const nz = dz / dist;

        if (aSeated && !bSeated) {
          posB.x += nx * overlap;
          posB.z += nz * overlap;
        } else if (bSeated && !aSeated) {
          posA.x -= nx * overlap;
          posA.z -= nz * overlap;
        } else if (!aSeated && !bSeated) {
          posA.x -= nx * overlap * 0.5;
          posA.z -= nz * overlap * 0.5;
          posB.x += nx * overlap * 0.5;
          posB.z += nz * overlap * 0.5;
        }
      }
    }
  }
}

/**
 * Checks proximity between non-controlled rabbits and triggers hugs or playful plushie fights.
 */
export interface TreatShopContext {
  bobaSpot: THREE.Vector3;
  bobaYaw: number;
  onBuyBoba: () => void;
  iceCreamOpen: boolean;
  iceCreamSpot: THREE.Vector3;
  iceCreamYaw: number;
  iceCreamOperator: RabbitActor | null;
}

export function updateRabbitInteractions(
  rabbits: RabbitActor[],
  activeIndex: number,
  dt: number,
  bbqSpot?: THREE.Vector3,
  bbqSeats?: THREE.Vector3[],
  playerBbqSeatIndex = -1,
  boxingRingCenter?: THREE.Vector3,
  parkPlaySpots?: ParkPlaySpot[],
  playerSpinnerSeat: THREE.Object3D | null = null,
  playerSwingSeat: THREE.Object3D | null = null,
  playerSeesawSeat: THREE.Object3D | null = null,
  pondSpots?: THREE.Vector3[],
  playerPondSpotIndex = -1,
  mulledWineSpots?: THREE.Vector3[],
  stallIntact = true,
  clothingStallSellerSpot?: THREE.Vector3,
  clothingStallBrowseSpots?: THREE.Vector3[],
  plazaBench?: PlazaBenchData,
  playerPlazaBenchSeatIndex = -1,
  playerPlazaBenchSleeping = false,
  nightFactor = 0,
  playerIndoorRabbitHomeId: string | null = null,
  treatShopContext?: TreatShopContext
): void {
  // Cancel interaction / BBQ / Park if participant became player-controlled
  const activeActor = rabbits[activeIndex];
  if (activeActor) {
    if (activeActor.homeRoutine !== 'out' && playerIndoorRabbitHomeId !== activeActor.doll.config.id) {
      cancelRabbitHomeRoutine(activeActor, false);
    }
    if (activeActor.interactionMode !== 'none' || activeActor.inRingMatch) {
      clearInteraction(activeActor, false);
    }
    if (activeActor.bbqState !== 'none' || activeActor.pendingFishBbq) {
      cancelNpcBbq(activeActor);
    }
    if (activeActor.parkState !== 'none') {
      cancelNpcPark(activeActor);
    }
    if (activeActor.pondState !== 'none') {
      cancelNpcPond(activeActor);
    }
    if (activeActor.mulledWineState !== 'none') {
      cancelNpcMulledWine(activeActor);
    }
    if (activeActor.clothingStallState !== 'none') {
      cancelNpcClothingStall(activeActor);
    }
    if (activeActor.treatShopState !== 'none') {
      cancelNpcTreatShop(activeActor);
    }
    if (activeActor.iceCreamPrankTarget !== null) {
      activeActor.iceCreamPrankTarget = null;
      activeActor.iceCreamPrankTimer = 0;
    }
    if (activeActor.clothingShoppingBagTimer > 0) {
      activeActor.clothingShoppingBagTimer = 0;
      activeActor.doll.setShoppingBagVisible(false);
    }
    if (activeActor.plazaBenchState !== 'none') {
      cancelNpcPlazaBench(activeActor);
    }
    if (activeActor.noelPourTimer > 0) {
      activeActor.noelPourTimer = 0;
      activeActor.noelPourTargetPos = null;
      activeActor.doll.setMulledWinePitcherVisible(false);
    }
    activeActor.knockedDownTimer = 0;
    activeActor.pushTimer = 0;
  }

  // Advance cooldowns & active interaction timers
  let activeBbqCount = 0;
  let activeParkCount = 0;
  let activePondCount = 0;
  let activeMulledWineCount = 0;
  let activeBobaShopperCount = 0;
  let activeIceCreamShopperCount = 0;
  let activeWalkTreatCount = 0;
  let activeClothingSeller: RabbitActor | null = null;
  let activeClothingBrowserCount = 0;
  let noelActor: RabbitActor | null = null;
  let waitingMulledWineNpc: RabbitActor | null = null;
  for (let i = 0; i < rabbits.length; i++) {
    const r = rabbits[i];
    if (r.doll.config.id === 'noel') noelActor = r;
    if (r.interactionCooldown > 0) {
      r.interactionCooldown = Math.max(0, r.interactionCooldown - dt);
    }
    if (r.bbqCooldown > 0) {
      r.bbqCooldown = Math.max(0, r.bbqCooldown - dt);
    }
    if (r.parkCooldown > 0) {
      r.parkCooldown = Math.max(0, r.parkCooldown - dt);
    }
    if (r.pondCooldown > 0) {
      r.pondCooldown = Math.max(0, r.pondCooldown - dt);
    }
    if (r.mulledWineCooldown > 0) {
      r.mulledWineCooldown = Math.max(0, r.mulledWineCooldown - dt);
    }
    if (r.clothingStallCooldown > 0) {
      r.clothingStallCooldown = Math.max(0, r.clothingStallCooldown - dt);
    }
    if (r.treatShopCooldown > 0) {
      r.treatShopCooldown = Math.max(0, r.treatShopCooldown - dt);
    }
    if (r.treatShopJustBought) {
      const bought = r.treatShopJustBought;
      r.treatShopJustBought = null;
      if (bought === 'boba') {
        treatShopContext?.onBuyBoba();
      } else if (bought === 'iceCream' && treatShopContext?.iceCreamOperator && Math.random() < 0.7) {
        const isZh = getLocale() === 'zh-TW';
        treatShopContext.iceCreamOperator.dialogueCloud.showTemporaryLine(
          isZh
            ? '多謝幫襯！新鮮軟雪糕拎住一路行一路食，小心唔好溶呀～ 🍦💛'
            : 'Enjoy your fresh soft-serve on your stroll—don’t let it melt~ 🍦💛',
          3.6
        );
      }
    }
    if (r.treatShopState !== 'none') {
      const iceCreamClosed =
        (r.treatShopState === 'walkingToIceCream' || r.treatShopState === 'buyingIceCream') &&
        !treatShopContext?.iceCreamOpen;
      if (
        iceCreamClosed ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.isInDojoRaidEvent ||
        r.isInBandShowEvent ||
        r.isInHomeGathering ||
        r.isOnPicnic ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.knockedDownTimer > 0
      ) {
        cancelNpcTreatShop(r);
      }
    }
    if (i !== activeIndex && r.walkTreatKind !== null) {
      if (
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.isInDojoRaidEvent ||
        r.isInBandShowEvent ||
        r.isInHomeGathering ||
        r.isOnPicnic ||
        r.inRingMatch ||
        r.knockedDownTimer > 0 ||
        r.bbqState !== 'none' ||
        r.pondState !== 'none' ||
        r.parkState !== 'none' ||
        r.mulledWineState !== 'none' ||
        r.clothingStallState !== 'none'
      ) {
        cancelRabbitWalkTreat(r);
      }
    }
    if (r.clothingShoppingBagTimer > 0) {
      r.clothingShoppingBagTimer = Math.max(0, r.clothingShoppingBagTimer - dt);
      if (
        r.clothingShoppingBagTimer <= 0 ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.inRingMatch ||
        r.knockedDownTimer > 0
      ) {
        r.clothingShoppingBagTimer = 0;
        r.doll.setShoppingBagVisible(false);
      }
    }
    if (r.plazaBenchCooldown > 0) {
      r.plazaBenchCooldown = Math.max(0, r.plazaBenchCooldown - dt);
    }
    if (!stallIntact) {
      if (r.mulledWineState !== 'none') cancelNpcMulledWine(r);
      if (r.noelPourTimer > 0) {
        r.noelPourTimer = 0;
        r.noelPourTargetPos = null;
        r.doll.setMulledWinePitcherVisible(false);
      }
    }
    if (r.chapelSpot && i !== activeIndex && !r.photoPoseActive) {
      r.chapelDutyTimer -= dt;
      if (r.chapelDutyTimer <= 0) {
        r.chapelDutyActive = !r.chapelDutyActive;
        r.chapelDutyTimer = 18 + Math.random() * 8;
        if (r.chapelDutyActive) {
          cancelNpcBbq(r);
          cancelNpcPark(r);
          cancelNpcPond(r);
          cancelNpcMulledWine(r);
          cancelNpcClothingStall(r);
          cancelNpcPlazaBench(r, plazaBench?.sleepStandPos, plazaBench?.yaw);
          r.laiseeTimer = 0;
          r.laiseeTargetPos = null;
          r.chapelPhotoCallTimer = 1.6 + Math.random() * 2.5;
        }
      }
    }
    if (r.bbqState !== 'none') {
      activeBbqCount++;
    }
    if (r.parkState !== 'none') {
      activeParkCount++;
    }
    if (r.pondState !== 'none') {
      activePondCount++;
    }
    if (r.mulledWineState !== 'none') {
      activeMulledWineCount++;
      if (r.mulledWineState === 'waiting' && !waitingMulledWineNpc) {
        waitingMulledWineNpc = r;
      }
    }
    if (r.treatShopState === 'walkingToBoba' || r.treatShopState === 'buyingBoba') {
      activeBobaShopperCount++;
    } else if (r.treatShopState === 'walkingToIceCream' || r.treatShopState === 'buyingIceCream') {
      activeIceCreamShopperCount++;
    }
    if (i !== activeIndex && r.walkTreatKind !== null) {
      activeWalkTreatCount++;
    }
    if (r.clothingStallState === 'walkingToSell' || r.clothingStallState === 'selling') {
      if (
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.knockedDownTimer > 0
      ) {
        cancelNpcClothingStall(r);
      } else {
        activeClothingSeller = r;
      }
    } else if (r.clothingStallState === 'walkingToBrowse' || r.clothingStallState === 'browsing') {
      activeClothingBrowserCount++;
    }
    if (r.interactionMode !== 'none' || (r.inRingMatch && r.ringState !== 'climbingOut')) {
      r.interactionTimer -= dt;
      if (
        r.interactionTimer <= 0 ||
        !r.partner ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null
      ) {
        clearInteraction(r);
      }
    }
  }

  // --- Autonomous Go-Out / Stay-Home Scheduler for all 18 rabbits! ---
  const maxBunniesAtHome = nightFactor > 0.45 ? 7 : 5;
  let activeHomeCount = 0;
  for (let i = 0; i < rabbits.length; i++) {
    if (i === activeIndex) continue;
    if (rabbits[i].homeRoutine !== 'out') activeHomeCount++;
  }
  const locale = getLocale();
  for (let i = 0; i < rabbits.length; i++) {
    if (i === activeIndex) continue;
    const r = rabbits[i];
    if (r.isInHomeGathering) continue;
    const spec = RABBIT_HOME_SPEC_BY_ID[r.doll.config.id];
    if (!spec) continue;

    const busyWithSpecial =
      r.talkingToPlayer ||
      r.giftingWithPlayer ||
      r.giftReactionTimer > 0 ||
      r.photoPoseActive ||
      r.isNpcDriving ||
      r.isNpcBiking ||
      r.isOnBus ||
      r.isOnOutdoorRide ||
      r.isRepairingLamp ||
      r.isReplacingBbqFood ||
      r.isInStallEvent ||
      r.isInCatwalkEvent ||
      r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
      r.isInDojoRaidEvent ||
      r.isInBandShowEvent ||
      r.vehicleTransition !== null ||
      r.inRingMatch ||
      r.clothingStallServingPlayer ||
      r.clothingStallServingLeung ||
      r.treatShopState !== 'none' ||
      r.walkTreatKind !== null;

    if (r.homeRoutine === 'out') {
      if (busyWithSpecial || r.indoorRoom !== null || r.isWalkingToIndoorDoor) continue;
      // 聖誕兔 only heads home for a cozy break when nobody is ordering mulled wine at the stall
      if (r.doll.config.id === 'noel' && (activeMulledWineCount > 0 || !stallIntact || r.noelPourTimer > 0)) {
        continue;
      }
      // Say my name (chloe) is permanently stationed at the clothing store (like 聖誕兔);
      // she only pops home briefly when nobody is browsing or shopping at the stall.
      if (
        r.doll.config.id === 'chloe' &&
        (activeClothingBrowserCount > 0 || r.clothingStallServingPlayer || r.clothingStallServingLeung)
      ) {
        continue;
      }
      r.homeRoutineTimer -= dt * (1 + nightFactor * 0.7);
      if (r.homeRoutineTimer <= 0) {
        if (activeHomeCount < maxBunniesAtHome) {
          cancelNpcBbq(r);
          cancelNpcPark(r);
          cancelNpcPond(r);
          cancelNpcMulledWine(r);
          cancelNpcClothingStall(r);
          cancelNpcPlazaBench(r, plazaBench?.sleepStandPos, plazaBench?.yaw);
          if (r.interactionMode !== 'none') clearInteraction(r, false);
          r.chapelDutyActive = false;
          r.laiseeTimer = 0;
          r.laiseeTargetPos = null;
          r.kungfuPose = 'none';
          r.flyTimer = 0;

          r.homeRoutine = 'walkingHome';
          r.isWalkingToIndoorDoor = true;
          r.homeWalkStuckTimer = 0;

          // Normally every rabbit sleeps in their OWN home's bed;
          // cheeky 訓覺兔 (bluebell) occasionally sneaks into a neighbor's house to nap in their bed!
          let chosenHomeId = spec.homeId;
          let chosenDoorPos = r.houseDoorPos;
          let isSneakingIntoNeighbor = false;
          if (r.doll.config.id === 'bluebell' && Math.random() < 0.38 && boundHomeDoorsByHomeId.size > 1) {
            const neighborSpecs = RABBIT_HOME_SPECS.filter(
              (s) => s.homeId !== spec.homeId && boundHomeDoorsByHomeId.has(s.homeId)
            );
            if (neighborSpecs.length > 0) {
              const targetSpec = neighborSpecs[Math.floor(Math.random() * neighborSpecs.length)];
              const targetDoor = boundHomeDoorsByHomeId.get(targetSpec.homeId);
              if (targetDoor) {
                chosenHomeId = targetSpec.homeId;
                chosenDoorPos = targetDoor.pos;
                isSneakingIntoNeighbor = true;
              }
            }
          }
          r.currentHomeTargetId = chosenHomeId;
          r.currentHomeDoorPos.copy(chosenDoorPos);
          r.homeActivityMode = isSneakingIntoNeighbor
            ? 'rest'
            : r.doll.config.id === 'bluebell'
              ? Math.random() < 0.78
                ? 'rest'
                : 'hobby'
              : Math.random() < 0.36 + nightFactor * 0.3
                ? 'rest'
                : 'hobby';
          activeHomeCount++;
          const trespassCopy = HOME_TRESPASS_LINES[locale];
          if (isSneakingIntoNeighbor) {
            const sneakLines = trespassCopy.bluebellSneakLines;
            r.dialogueCloud.showTemporaryLine(
              sneakLines[Math.floor(Math.random() * sneakLines.length)],
              4.2
            );
          } else {
            const ownerProf = getRabbitHomeOwnerProfile(spec, r.doll.config.id);
            const lines =
              locale === 'zh-TW' ? ownerProf.headingHomeLinesZh : ownerProf.headingHomeLinesEn;
            if (lines.length > 0) {
              r.dialogueCloud.showTemporaryLine(
                lines[Math.floor(Math.random() * lines.length)],
                4.0
              );
            }
          }
        } else {
          r.homeRoutineTimer = 14 + Math.random() * 14;
        }
      }
    } else if (r.homeRoutine === 'atHomeInside' || r.homeRoutine === 'atHomeYard') {
      if (busyWithSpecial) {
        cancelRabbitHomeRoutine(r, true);
        continue;
      }
      // Keep anyone inside the room the player is currently visiting so they don't vanish mid-visit!
      if (
        r.homeRoutine === 'atHomeInside' &&
        (playerIndoorRabbitHomeId === r.currentHomeTargetId ||
          playerIndoorRabbitHomeId === spec.homeId ||
          playerIndoorRabbitHomeId === r.doll.config.id)
      ) {
        r.homeRoutineTimer = Math.max(r.homeRoutineTimer, 12);
        continue;
      }

      // If a homeowner is inside their own house and catches an intruder (e.g. 訓覺兔) sleeping in their bed
      // while the player is outdoors, kick the intruder right out the front door!
      if (
        r.homeRoutine === 'atHomeInside' &&
        r.currentHomeTargetId === spec.homeId &&
        playerIndoorRabbitHomeId !== spec.homeId
      ) {
        const intruder = rabbits.find(
          (other, oIdx) =>
            oIdx !== activeIndex &&
            other !== r &&
            !other.isInHomeGathering &&
            other.homeRoutine === 'atHomeInside' &&
            other.currentHomeTargetId === spec.homeId &&
            !spec.ownerIds.includes(other.doll.config.id)
        );
        if (intruder) {
          const doorInfo = boundHomeDoorsByHomeId.get(spec.homeId);
          cancelRabbitHomeRoutine(intruder, true);
          const outYaw = doorInfo?.rotY ?? 0;
          const outX = Math.sin(outYaw);
          const outZ = Math.cos(outYaw);
          intruder.doll.root.rotation.set(0, outYaw, 0);
          intruder.knockVelocity.set(outX * 4.8, 0, outZ * 4.8);
          intruder.verticalVelocity = 4.6;
          intruder.isGrounded = false;
          intruder.wanderTarget.set(
            intruder.houseDoorPos.x,
            0,
            intruder.houseDoorPos.z
          );
          intruder.pauseTimer = 0.4;
          const copy = HOME_TRESPASS_LINES[locale];
          const fleeLines = copy.intruderFleeLines;
          intruder.dialogueCloud.showTemporaryLine(
            fleeLines[Math.floor(Math.random() * fleeLines.length)],
            4.5
          );
          const scoldPool =
            intruder.doll.config.id === 'bluebell'
              ? copy.ownerKickBluebellLines
              : copy.ownerScoldLines;
          r.dialogueCloud.showTemporaryLine(
            scoldPool[Math.floor(Math.random() * scoldPool.length)],
            4.2
          );
        }
      }

      r.homeRoutineTimer -= dt;
      if (r.homeRoutineTimer <= 0) {
        const wasInside = r.homeRoutine === 'atHomeInside';
        cancelRabbitHomeRoutine(r, wasInside);
        if (wasInside) {
          const angle = Math.random() * Math.PI * 2;
          r.wanderTarget.set(Math.cos(angle) * 14, 0, Math.sin(angle) * 14);
          r.pauseTimer = 0.25;
        }
        const ownerProf = getRabbitHomeOwnerProfile(spec, r.doll.config.id);
        const leaveLines =
          locale === 'zh-TW' ? ownerProf.leavingHomeLinesZh : ownerProf.leavingHomeLinesEn;
        if (leaveLines.length > 0) {
          r.dialogueCloud.showTemporaryLine(
            leaveLines[Math.floor(Math.random() * leaveLines.length)],
            4.2
          );
        }
      }
    } else if (r.homeRoutine === 'walkingHome' && busyWithSpecial) {
      cancelRabbitHomeRoutine(r, false);
    }
  }

  // Schedule periodic Boxing Ring bouts: either (白色粗腳兔 vs 啡色粗腳兔) or (結B vs 婚B)!
  if (boxingRingCenter && !rabbits.some((r) => r.isInDojoRaidEvent)) {
    const anyInRing = rabbits.some((r) => r.inRingMatch);
    if (!anyInRing) {
      ringMatchCooldown -= dt;
      if (ringMatchCooldown <= 0) {
        const pairIds: [string, string] = ringMatchNextIsWedding
          ? ['groom', 'bride']
          : ['ribbonWhite', 'ribbonTan'];
        ringMatchNextIsWedding = !ringMatchNextIsWedding;

        const idxA = rabbits.findIndex((r) => r.doll.config.id === pairIds[0]);
        const idxB = rabbits.findIndex((r) => r.doll.config.id === pairIds[1]);
        const a = idxA >= 0 ? rabbits[idxA] : null;
        const b = idxB >= 0 ? rabbits[idxB] : null;

        if (
          a &&
          b &&
          idxA !== activeIndex &&
          idxB !== activeIndex &&
          !a.photoPoseActive &&
          !b.photoPoseActive &&
          !a.talkingToPlayer &&
          !a.giftingWithPlayer &&
          a.giftReactionTimer <= 0 &&
          !b.talkingToPlayer &&
          !b.giftingWithPlayer &&
          b.giftReactionTimer <= 0 &&
          a.indoorRoom === null &&
          !a.isWalkingToIndoorDoor &&
          b.indoorRoom === null &&
          !b.isWalkingToIndoorDoor &&
          !a.isNpcDriving &&
          !a.isNpcBiking &&
          !a.isOnBus &&
          !a.isOnOutdoorRide &&
          !a.vehicleTransition &&
          !a.clothingStallServingPlayer &&
          !b.isNpcDriving &&
          !b.isNpcBiking &&
          !b.isOnBus &&
          !b.isOnOutdoorRide &&
          !b.vehicleTransition &&
          !b.clothingStallServingPlayer
        ) {
          cancelNpcBbq(a);
          cancelNpcBbq(b);
          cancelNpcPark(a);
          cancelNpcPark(b);
          cancelNpcPond(a);
          cancelNpcPond(b);
          cancelNpcMulledWine(a);
          cancelNpcMulledWine(b);
          cancelNpcClothingStall(a);
          cancelNpcClothingStall(b);
          if (a.interactionMode !== 'none') clearInteraction(a);
          if (b.interactionMode !== 'none') clearInteraction(b);

          // Walk smoothly to the boxing ring first instead of teleporting!
          a.inRingMatch = true;
          b.inRingMatch = true;
          a.ringState = 'walkingTo';
          b.ringState = 'walkingTo';
          a.interactionMode = 'none';
          b.interactionMode = 'none';
          a.partner = b;
          b.partner = a;
          a.interactionTimer = 36;
          b.interactionTimer = 36;
          a.knockedDownTimer = 0;
          b.knockedDownTimer = 0;
          a.laiseeTimer = 0;
          b.laiseeTimer = 0;
          a.laiseeTargetPos = null;
          b.laiseeTargetPos = null;

          a.ringCornerPos.set(boxingRingCenter.x - 1.85, boxingRingCenter.y, boxingRingCenter.z);
          b.ringCornerPos.set(boxingRingCenter.x + 1.85, boxingRingCenter.y, boxingRingCenter.z);
          const entryX = boxingRingCenter.x + 5.65;
          const entryZA = boxingRingCenter.z - 1.5;
          const entryZB = boxingRingCenter.z + 1.5;
          a.ringEntryPos.set(entryX, getTerrainHeight(entryX, entryZA), entryZA);
          b.ringEntryPos.set(entryX, getTerrainHeight(entryX, entryZB), entryZB);
        } else {
          ringMatchCooldown = 5.0;
        }
      }
    }
  }

  // Prioritize letting free NPC bunnies stroll to the Ice Cream Truck (when open) & Night Market Boba Stall
  // so players regularly see bunnies walking around the village eating ice cream & sipping bubble tea!
  if (treatShopContext && activeWalkTreatCount + activeBobaShopperCount + activeIceCreamShopperCount < 6) {
    const startTreatIdx = Math.floor(Math.random() * rabbits.length);
    for (let k = 0; k < rabbits.length; k++) {
      const i = (startTreatIdx + k) % rabbits.length;
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        r === treatShopContext.iceCreamOperator ||
        r.staysAtHome ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.chapelDutyActive ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.isInDojoRaidEvent ||
        r.isInBandShowEvent ||
        r.isInHomeGathering ||
        r.isOnPicnic ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.interactionMode !== 'none' ||
        r.bbqState !== 'none' ||
        r.parkState !== 'none' ||
        r.pondState !== 'none' ||
        r.mulledWineState !== 'none' ||
        r.clothingStallState !== 'none' ||
        r.plazaBenchState !== 'none' ||
        r.treatShopState !== 'none' ||
        r.walkTreatKind !== null ||
        r.snackEatTimer > 0 ||
        r.treatShopCooldown > 0
      ) {
        continue;
      }

      const wantIceCream =
        treatShopContext.iceCreamOpen &&
        activeIceCreamShopperCount < 3 &&
        (activeBobaShopperCount >= 2 || Math.random() < 0.65);
      const wantBoba = !wantIceCream && activeBobaShopperCount < 2;

      if (wantIceCream) {
        const slotOffsets = [-0.85, 0, 0.85];
        const slotSign = slotOffsets[activeIceCreamShopperCount % slotOffsets.length];
        const sideX = Math.cos(treatShopContext.iceCreamYaw) * slotSign;
        const sideZ = -Math.sin(treatShopContext.iceCreamYaw) * slotSign;
        r.treatShopTarget.set(
          treatShopContext.iceCreamSpot.x + sideX,
          0,
          treatShopContext.iceCreamSpot.z + sideZ
        );
        r.treatShopTarget.y = getTerrainHeight(r.treatShopTarget.x, r.treatShopTarget.z);
        r.treatShopYaw = treatShopContext.iceCreamYaw;
        r.treatShopState = 'walkingToIceCream';
        r.treatShopTimer = 55;
        activeIceCreamShopperCount++;
        if (activeWalkTreatCount + activeBobaShopperCount + activeIceCreamShopperCount >= 6) break;
      } else if (wantBoba) {
        const slotSign = activeBobaShopperCount === 0 ? -0.7 : 0.7;
        const sideX = Math.cos(treatShopContext.bobaYaw) * slotSign;
        const sideZ = -Math.sin(treatShopContext.bobaYaw) * slotSign;
        r.treatShopTarget.set(
          treatShopContext.bobaSpot.x + sideX,
          0,
          treatShopContext.bobaSpot.z + sideZ
        );
        r.treatShopTarget.y = getTerrainHeight(r.treatShopTarget.x, r.treatShopTarget.z);
        r.treatShopYaw = treatShopContext.bobaYaw;
        r.treatShopState = 'walkingToBoba';
        r.treatShopTimer = 60;
        activeBobaShopperCount++;
        if (activeWalkTreatCount + activeBobaShopperCount + activeIceCreamShopperCount >= 6) break;
      }
    }
  }

  // Let up to 6 non-controlled bunnies head up to the North Playground Park to play!
  if (parkPlaySpots && parkPlaySpots.length > 0 && activeParkCount < 6) {
    const usedParkSpots = new Set<number>();
    for (const r of rabbits) {
      if (r.parkState !== 'none' && r.parkSpotIndex >= 0) {
        usedParkSpots.add(r.parkSpotIndex);
      }
    }

    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        r.staysAtHome ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.chapelDutyActive ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.interactionMode !== 'none' ||
        r.bbqState !== 'none' ||
        r.parkState !== 'none' ||
        r.pondState !== 'none' ||
        r.mulledWineState !== 'none' ||
        r.clothingStallState !== 'none' ||
        r.plazaBenchState !== 'none' ||
        r.treatShopState !== 'none' ||
        r.walkTreatKind !== null ||
        r.parkCooldown > 0
      ) {
        continue;
      }
      // Pick an unoccupied playground attraction
      let chosen = -1;
      const startOffset = Math.floor(Math.random() * parkPlaySpots.length);
      for (let k = 0; k < parkPlaySpots.length; k++) {
        const sIdx = (startOffset + k) % parkPlaySpots.length;
        if (
          !usedParkSpots.has(sIdx) &&
          (!playerSpinnerSeat || parkPlaySpots[sIdx].seatObject !== playerSpinnerSeat) &&
          (!playerSwingSeat || parkPlaySpots[sIdx].seatObject !== playerSwingSeat) &&
          (!playerSeesawSeat || parkPlaySpots[sIdx].seatObject !== playerSeesawSeat)
        ) {
          chosen = sIdx;
          break;
        }
      }
      if (chosen === -1) break;

      usedParkSpots.add(chosen);
      r.parkSpotIndex = chosen;
      r.parkSpotKind = parkPlaySpots[chosen].kind;
      r.parkSpotTarget.copy(parkPlaySpots[chosen].pos);
      r.parkSeatObject = parkPlaySpots[chosen].seatObject ?? null;
      r.parkState = 'walking';
      r.parkTimer = 11 + Math.random() * 5;
      activeParkCount++;
      if (activeParkCount >= 6) break;
    }
  }

  // Any NPC who just caught a fish at the pond immediately takes it to an open BBQ stool to grill & eat!
  if (bbqSpot && bbqSeats && bbqSeats.length > 0) {
    const usedSeats = new Set<number>();
    if (playerBbqSeatIndex >= 0) usedSeats.add(playerBbqSeatIndex);
    for (const r of rabbits) {
      if (r.bbqState !== 'none' && r.bbqSeatIndex >= 0) {
        usedSeats.add(r.bbqSeatIndex);
      }
    }

    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (!r.pendingFishBbq) continue;
      r.pendingFishBbq = false;

      if (
        r.staysAtHome ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.chapelDutyActive ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.interactionMode !== 'none' ||
        r.bbqState !== 'none'
      ) {
        r.bbqFishColor = null;
        r.bbqFishLabel = null;
        r.doll.setCarriedFishColor(null);
        continue;
      }

      let openIdx = -1;
      for (let s = 0; s < bbqSeats.length; s++) {
        if (!usedSeats.has(s)) {
          openIdx = s;
          break;
        }
      }
      if (openIdx === -1) {
        r.bbqFishColor = null;
        r.bbqFishLabel = null;
        r.doll.setCarriedFishColor(null);
        continue;
      }

      usedSeats.add(openIdx);
      r.bbqSeatIndex = openIdx;
      r.bbqSpotTarget.copy(bbqSeats[openIdx]);
      r.bbqFood = 'fish';
      r.bbqRoastElapsed = 0;
      r.bbqState = 'walking';
      r.bbqTimer = 5.4 + Math.random() * 2.0;
      r.doll.setCarriedFishColor(r.bbqFishColor ?? '#ff9a3c');
      const carryLines = t().bbq.fishCarryLines;
      r.dialogueCloud.showTemporaryLine(
        carryLines[Math.floor(Math.random() * carryLines.length)],
        4.4
      );
      activeBbqCount++;
    }
  }

  // Let up to 4 non-controlled bunnies sit on open stools around the BBQ firepit!
  if (bbqSpot && bbqSeats && bbqSeats.length > 0 && activeBbqCount < 4) {
    const usedSeats = new Set<number>();
    if (playerBbqSeatIndex >= 0) usedSeats.add(playerBbqSeatIndex);
    for (const r of rabbits) {
      if (r.bbqState !== 'none' && r.bbqSeatIndex >= 0) {
        usedSeats.add(r.bbqSeatIndex);
      }
    }

    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        r.staysAtHome ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.chapelDutyActive ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.interactionMode !== 'none' ||
        r.bbqState !== 'none' ||
        r.parkState !== 'none' ||
        r.pondState !== 'none' ||
        r.mulledWineState !== 'none' ||
        r.clothingStallState !== 'none' ||
        r.plazaBenchState !== 'none' ||
        r.treatShopState !== 'none' ||
        r.walkTreatKind !== null ||
        r.bbqCooldown > 0
      ) {
        continue;
      }
      // Find an unoccupied BBQ stool
      let openIdx = -1;
      for (let s = 0; s < bbqSeats.length; s++) {
        if (!usedSeats.has(s)) {
          openIdx = s;
          break;
        }
      }
      if (openIdx === -1) break;

      usedSeats.add(openIdx);
      r.bbqSeatIndex = openIdx;
      r.bbqSpotTarget.copy(bbqSeats[openIdx]);
      r.bbqFood = null;
      r.bbqFishColor = null;
      r.bbqFishLabel = null;
      r.bbqRoastElapsed = 0;
      r.bbqState = 'walking';
      r.bbqTimer = 7.5 + Math.random() * 4.0;
      activeBbqCount++;
      if (activeBbqCount >= 4) break;
    }
  }

  // Let up to 2 non-controlled bunnies stroll over to the village pond to fish or feed the ducks!
  if (pondSpots && pondSpots.length > 0 && activePondCount < 2) {
    const usedPondSpots = new Set<number>();
    if (playerPondSpotIndex >= 0) usedPondSpots.add(playerPondSpotIndex);
    for (const r of rabbits) {
      if (r.pondState !== 'none' && r.pondSpotIndex >= 0) {
        usedPondSpots.add(r.pondSpotIndex);
      }
    }

    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        r.staysAtHome ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.chapelDutyActive ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.interactionMode !== 'none' ||
        r.bbqState !== 'none' ||
        r.parkState !== 'none' ||
        r.pondState !== 'none' ||
        r.mulledWineState !== 'none' ||
        r.clothingStallState !== 'none' ||
        r.plazaBenchState !== 'none' ||
        r.treatShopState !== 'none' ||
        r.walkTreatKind !== null ||
        r.pondCooldown > 0
      ) {
        continue;
      }
      let openIdx = -1;
      const startOffset = Math.floor(Math.random() * pondSpots.length);
      for (let k = 0; k < pondSpots.length; k++) {
        const sIdx = (startOffset + k) % pondSpots.length;
        if (!usedPondSpots.has(sIdx)) {
          openIdx = sIdx;
          break;
        }
      }
      if (openIdx === -1) break;

      usedPondSpots.add(openIdx);
      r.pondSpotIndex = openIdx;
      r.pondSpotTarget.copy(pondSpots[openIdx]);
      const willFish = Math.random() < 0.62;
      r.pondState = willFish ? 'walkingFish' : 'walkingFeed';
      r.pondTimer = willFish ? 9.5 + Math.random() * 5.5 : 4.8 + Math.random() * 2.5;
      r.pondBiteTimer = 0;
      r.pondDidCatch = false;
      r.pondFeedTossTimer = 0;
      activePondCount++;
      if (activePondCount >= 2) break;
    }
  }

  // Let up to 3 random non-controlled bunnies stroll over to the Christmas stall to drink mulled wine!
  if (stallIntact && mulledWineSpots && mulledWineSpots.length > 0 && activeMulledWineCount < 3) {
    const usedWineSpots = new Set<number>();
    for (const r of rabbits) {
      if (r.mulledWineState !== 'none' && r.mulledWineSpotIndex >= 0) {
        usedWineSpots.add(r.mulledWineSpotIndex);
      }
    }

    const startRabbitIdx = Math.floor(Math.random() * rabbits.length);
    for (let k = 0; k < rabbits.length; k++) {
      const i = (startRabbitIdx + k) % rabbits.length;
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        r.staysAtHome ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.chapelDutyActive ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.interactionMode !== 'none' ||
        r.bbqState !== 'none' ||
        r.parkState !== 'none' ||
        r.pondState !== 'none' ||
        r.mulledWineState !== 'none' ||
        r.clothingStallState !== 'none' ||
        r.plazaBenchState !== 'none' ||
        r.treatShopState !== 'none' ||
        r.walkTreatKind !== null ||
        r.mulledWineCooldown > 0
      ) {
        continue;
      }
      let openIdx = -1;
      const spotOffset = Math.floor(Math.random() * mulledWineSpots.length);
      for (let m = 0; m < mulledWineSpots.length; m++) {
        const sIdx = (spotOffset + m) % mulledWineSpots.length;
        if (!usedWineSpots.has(sIdx)) {
          openIdx = sIdx;
          break;
        }
      }
      if (openIdx === -1) break;

      usedWineSpots.add(openIdx);
      r.mulledWineSpotIndex = openIdx;
      r.mulledWineSpotTarget.copy(mulledWineSpots[openIdx]);
      r.mulledWineState = 'walking';
      r.mulledWineInvited = false;
      r.mulledWineTimer = 0;
      activeMulledWineCount++;
      if (activeMulledWineCount >= 3) break;
    }
  }

  // Have 聖誕兔 (noel) happily pour mulled wine whenever an NPC bunny is waiting at the counter!
  if (
    stallIntact &&
    waitingMulledWineNpc &&
    noelActor &&
    noelActor !== activeActor &&
    noelActor.noelPourTimer <= 0 &&
    !noelActor.isInStallEvent &&
    !noelActor.talkingToPlayer &&
    !noelActor.giftingWithPlayer &&
    noelActor.giftReactionTimer <= 0 &&
    !noelActor.photoPoseActive &&
    !noelActor.isNpcDriving &&
    !noelActor.isNpcBiking &&
    !noelActor.isOnBus &&
    !noelActor.isOnOutdoorRide &&
    noelActor.knockedDownTimer <= 0
  ) {
    noelActor.noelPourTimer = Math.max(1.35, waitingMulledWineNpc.mulledWineTimer);
    noelActor.noelPourTargetPos = waitingMulledWineNpc.doll.root.position.clone();
    noelActor.doll.setMulledWinePitcherVisible(true);
    if (Math.random() < 0.6) {
      const pourLines = t().mulledWine.noelPourLines;
      noelActor.dialogueCloud.showTemporaryLine(
        pourLines[Math.floor(Math.random() * pourLines.length)],
        3.2
      );
    }
  }

  // Say my name (chloe) is permanently stationed at the boutique clothing stall (like 聖誕兔 at the Christmas stall).
  // If she is temporarily away (e.g., player-controlled, at home, or in a special event), let 花裙兔 (maple) or 黑裙兔 (velvet) cover!
  if (clothingStallSellerSpot) {
    const chloeIdx = rabbits.findIndex((r) => r.doll.config.id === 'chloe');
    const chloeActor = chloeIdx >= 0 ? rabbits[chloeIdx] : null;
    const chloeOnDuty =
      chloeActor !== null &&
      chloeIdx !== activeIndex &&
      chloeActor.homeRoutine === 'out' &&
      chloeActor.indoorRoom === null &&
      !chloeActor.isWalkingToIndoorDoor &&
      !chloeActor.talkingToPlayer &&
      !chloeActor.giftingWithPlayer &&
      chloeActor.giftReactionTimer <= 0 &&
      !chloeActor.photoPoseActive &&
      !chloeActor.isNpcDriving &&
      !chloeActor.isNpcBiking &&
      !chloeActor.isOnBus &&
      !chloeActor.isOnOutdoorRide &&
      !chloeActor.isInStallEvent &&
      !chloeActor.isInCatwalkEvent &&
      !chloeActor.isInFounderPatrolEvent &&
      !chloeActor.inRingMatch &&
      chloeActor.knockedDownTimer <= 0;

    if (
      chloeOnDuty &&
      activeClothingSeller &&
      activeClothingSeller !== chloeActor &&
      !activeClothingSeller.clothingStallServingPlayer &&
      !activeClothingSeller.clothingStallServingLeung
    ) {
      cancelNpcClothingStall(activeClothingSeller);
      activeClothingSeller = null;
    }

    if (!activeClothingSeller && !chloeOnDuty) {
      clothingStallNextShiftTimer -= dt;
      if (clothingStallNextShiftTimer <= 0) {
        const candidates: RabbitActor[] = [];
        for (let i = 0; i < rabbits.length; i++) {
          if (i === activeIndex) continue;
          const r = rabbits[i];
          if (!CLOTHING_STALL_SELLER_IDS.has(r.doll.config.id)) continue;
          if (
            r.staysAtHome ||
            r.talkingToPlayer ||
            r.giftingWithPlayer ||
            r.giftReactionTimer > 0 ||
            r.photoPoseActive ||
            r.chapelDutyActive ||
            r.isNpcDriving ||
            r.isNpcBiking ||
            r.isOnBus ||
            r.isOnOutdoorRide ||
            r.isRepairingLamp ||
            r.isReplacingBbqFood ||
            r.isInStallEvent ||
            r.isInCatwalkEvent ||
            r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
            r.indoorRoom !== null ||
            r.isWalkingToIndoorDoor ||
            r.vehicleTransition !== null ||
            r.inRingMatch ||
            r.knockedDownTimer > 0 ||
            r.interactionMode !== 'none' ||
            r.bbqState !== 'none' ||
            r.parkState !== 'none' ||
            r.pondState !== 'none' ||
            r.mulledWineState !== 'none' ||
            r.clothingStallState !== 'none' ||
            r.plazaBenchState !== 'none' ||
            r.treatShopState !== 'none' ||
            r.walkTreatKind !== null
          ) {
            continue;
          }
          candidates.push(r);
        }
        if (candidates.length > 0) {
          const chosen = candidates[Math.floor(Math.random() * candidates.length)];
          chosen.clothingStallState = 'walkingToSell';
          chosen.clothingStallSpotTarget.copy(clothingStallSellerSpot);
          chosen.clothingStallSpotIndex = -1;
          chosen.clothingStallTimer = 28 + Math.random() * 12;
          chosen.clothingStallLineTimer = 0;
          activeClothingSeller = chosen;
          clothingStallNextShiftTimer = 5 + Math.random() * 5;
        } else {
          clothingStallNextShiftTimer = 4.0;
        }
      }
    }

    // While a fashionista bunny is actively selling clothes, let up to 4 idle bunnies gather at the stall
    // (1 trying on new outfits + 2-3 friends standing beside them giving fashion opinions!).
    if (
      activeClothingSeller &&
      activeClothingSeller.clothingStallState === 'selling' &&
      clothingStallBrowseSpots &&
      clothingStallBrowseSpots.length > 0 &&
      activeClothingBrowserCount < 4
    ) {
      const usedBrowseSpots = new Set<number>();
      let activeTryOnBunny: RabbitActor | null = null;
      for (const r of rabbits) {
        if (
          (r.clothingStallState === 'walkingToBrowse' || r.clothingStallState === 'browsing') &&
          r.clothingStallSpotIndex >= 0
        ) {
          usedBrowseSpots.add(r.clothingStallSpotIndex);
          if (r.clothingStallRole === 'tryOn' && !activeTryOnBunny) {
            activeTryOnBunny = r;
          }
        }
      }
      const maxGatherCount = Math.min(clothingStallBrowseSpots.length, 4);
      const startIdx = Math.floor(Math.random() * rabbits.length);
      for (let k = 0; k < rabbits.length; k++) {
        const i = (startIdx + k) % rabbits.length;
        if (i === activeIndex) continue;
        const r = rabbits[i];
        if (
          r.staysAtHome ||
          r.talkingToPlayer ||
          r.giftingWithPlayer ||
          r.giftReactionTimer > 0 ||
          r.photoPoseActive ||
          r.chapelDutyActive ||
          r.isNpcDriving ||
          r.isNpcBiking ||
          r.isOnBus ||
          r.isOnOutdoorRide ||
          r.isRepairingLamp ||
          r.isReplacingBbqFood ||
          r.isInStallEvent ||
          r.isInCatwalkEvent ||
          r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
          r.indoorRoom !== null ||
          r.isWalkingToIndoorDoor ||
          r.vehicleTransition !== null ||
          r.inRingMatch ||
          r.interactionMode !== 'none' ||
          r.bbqState !== 'none' ||
          r.parkState !== 'none' ||
          r.pondState !== 'none' ||
          r.mulledWineState !== 'none' ||
          r.clothingStallState !== 'none' ||
          r.plazaBenchState !== 'none' ||
          r.treatShopState !== 'none' ||
          r.walkTreatKind !== null ||
          r.clothingStallCooldown > 0
        ) {
          continue;
        }
        let openIdx = -1;
        const spotOffset = Math.floor(Math.random() * clothingStallBrowseSpots.length);
        for (let m = 0; m < clothingStallBrowseSpots.length; m++) {
          const sIdx = (spotOffset + m) % clothingStallBrowseSpots.length;
          if (!usedBrowseSpots.has(sIdx)) {
            openIdx = sIdx;
            break;
          }
        }
        if (openIdx === -1) break;
        usedBrowseSpots.add(openIdx);
        r.clothingStallSpotIndex = openIdx;
        r.clothingStallSpotTarget.copy(clothingStallBrowseSpots[openIdx]);
        r.clothingStallState = 'walkingToBrowse';
        r.clothingStallTimer = 0;
        if (!activeTryOnBunny) {
          r.clothingStallRole = 'tryOn';
          r.clothingTryOnBuddy = null;
          activeTryOnBunny = r;
        } else {
          r.clothingStallRole = 'advisor';
          r.clothingTryOnBuddy = activeTryOnBunny;
          r.clothingLastAdvisedOutfitId = null;
        }
        activeClothingBrowserCount++;
        if (activeClothingBrowserCount >= maxGatherCount) break;
      }

      // Keep every advisor linked to the current try-on bunny & stagger their opinions
      if (activeTryOnBunny) {
        let advisorIdx = 0;
        for (const r of rabbits) {
          if (
            (r.clothingStallState === 'walkingToBrowse' || r.clothingStallState === 'browsing') &&
            r.clothingStallRole === 'advisor'
          ) {
            r.clothingTryOnBuddy = activeTryOnBunny;
            if (
              activeTryOnBunny.clothingTryOnOutfitId &&
              r.clothingLastAdvisedOutfitId !== activeTryOnBunny.clothingTryOnOutfitId &&
              r.clothingAdvisorLineTimer <= 0
            ) {
              r.clothingAdvisorLineTimer = 1.1 + advisorIdx * 1.75 + Math.random() * 0.45;
            }
            advisorIdx++;
          }
        }
      }
    } else if (!activeClothingSeller && activeClothingBrowserCount > 0) {
      for (const r of rabbits) {
        if (r.clothingStallState === 'walkingToBrowse' || r.clothingStallState === 'browsing') {
          cancelNpcClothingStall(r);
        }
      }
    }
  }

  // Let idle non-controlled bunnies sit on the sunny plaza wooden bench (and 訓覺兔 stretches out to nap!)
  if (plazaBench && plazaBench.seats.length > 0) {
    let someoneSleepingOrHeadingToSleep = playerPlazaBenchSleeping;
    const usedBenchSeats = new Set<number>();
    if (playerPlazaBenchSeatIndex >= 0 && !playerPlazaBenchSleeping) {
      usedBenchSeats.add(playerPlazaBenchSeatIndex);
    }
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (r.plazaBenchState === 'none') continue;
      if (
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
        r.homeRoutine !== 'out' ||
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.knockedDownTimer > 0
      ) {
        const standPos =
          r.plazaBenchState === 'sleeping'
            ? plazaBench.sleepStandPos
            : plazaBench.seats[r.plazaBenchSeatIndex]?.standPos ?? plazaBench.sleepStandPos;
        cancelNpcPlazaBench(r, standPos, plazaBench.yaw);
        continue;
      }
      if (r.plazaBenchState === 'sleeping' || r.doll.config.id === 'bluebell') {
        someoneSleepingOrHeadingToSleep = true;
      } else if (r.plazaBenchSeatIndex >= 0) {
        usedBenchSeats.add(r.plazaBenchSeatIndex);
      }
    }

    const totalBenchUsers =
      (playerPlazaBenchSeatIndex >= 0 ? 1 : 0) +
      usedBenchSeats.size +
      (someoneSleepingOrHeadingToSleep && !playerPlazaBenchSleeping ? 1 : 0);

    if (!someoneSleepingOrHeadingToSleep && usedBenchSeats.size < plazaBench.seats.length) {
      const startIdx = Math.floor(Math.random() * rabbits.length);
      for (let k = 0; k < rabbits.length; k++) {
        const i = (startIdx + k) % rabbits.length;
        if (i === activeIndex) continue;
        const r = rabbits[i];
        if (
          r.staysAtHome ||
          r.talkingToPlayer ||
          r.giftingWithPlayer ||
          r.giftReactionTimer > 0 ||
          r.photoPoseActive ||
          r.chapelDutyActive ||
          r.isNpcDriving ||
          r.isNpcBiking ||
          r.isOnBus ||
          r.isOnOutdoorRide ||
          r.isRepairingLamp ||
          r.isReplacingBbqFood ||
          r.isInStallEvent ||
          r.isInCatwalkEvent ||
          r.isInFounderPatrolEvent ||
        r.isInLeungKickEvent ||
          r.indoorRoom !== null ||
          r.isWalkingToIndoorDoor ||
          r.vehicleTransition !== null ||
          r.inRingMatch ||
          r.knockedDownTimer > 0 ||
          r.interactionMode !== 'none' ||
          r.bbqState !== 'none' ||
          r.parkState !== 'none' ||
          r.pondState !== 'none' ||
          r.mulledWineState !== 'none' ||
          r.clothingStallState !== 'none' ||
          r.plazaBenchState !== 'none' ||
          r.treatShopState !== 'none' ||
          r.walkTreatKind !== null ||
          r.plazaBenchCooldown > 0
        ) {
          continue;
        }
        // Only send bunnies who are reasonably near the plaza so the bench stays naturally active
        const distToBench = Math.hypot(
          r.doll.root.position.x - plazaBench.center.x,
          r.doll.root.position.z - plazaBench.center.z
        );
        if (distToBench > (r.doll.config.id === 'bluebell' ? 22 : 14)) continue;

        if (r.doll.config.id === 'bluebell') {
          // 訓覺兔 needs the full bench to stretch out and sleep!
          if (totalBenchUsers > 0 || usedBenchSeats.size > 0) continue;
          r.plazaBenchState = 'walking';
          r.plazaBenchSeatIndex = 0;
          r.plazaBenchTimer = 18 + Math.random() * 10;
          r.plazaBenchInvited = false;
          someoneSleepingOrHeadingToSleep = true;
          break;
        } else {
          let openSeat = -1;
          for (let s = 0; s < plazaBench.seats.length; s++) {
            if (!usedBenchSeats.has(s)) {
              openSeat = s;
              break;
            }
          }
          if (openSeat === -1) break;
          usedBenchSeats.add(openSeat);
          r.plazaBenchState = 'walking';
          r.plazaBenchSeatIndex = openSeat;
          r.plazaBenchTimer = 11 + Math.random() * 7;
          r.plazaBenchInvited = false;
          break;
        }
      }
    }
  }

  // Pair up nearby idle/wandering non-controlled rabbits (and let 婚B / 結B ask for 人情利是!)
  const catwalkActive = rabbits.some((r) => r.isInCatwalkEvent);
  for (let i = 0; i < rabbits.length; i++) {
    if (i === activeIndex) continue;
    const a = rabbits[i];
    if (a.laiseeCooldown > 0) {
      a.laiseeCooldown = Math.max(0, a.laiseeCooldown - dt);
    }
    if (a.laiseeTimer > 0) {
      // Cancel 人情 chase if target entered catwalk or a catwalk show is happening right at the chapel
      const targetIsCatwalking =
        a.laiseeTargetPos !== null &&
        rabbits.some((r) => r.isInCatwalkEvent && r.doll.root.position === a.laiseeTargetPos);
      if (targetIsCatwalking) {
        a.laiseeTimer = 0;
        a.laiseeTargetPos = null;
        a.laiseeCooldown = 4.0;
      } else {
        a.laiseeTimer -= dt;
        if (a.laiseeTimer <= 0) {
          a.laiseeTimer = 0;
          a.laiseeTargetPos = null;
          a.laiseeCooldown = 6.5 + Math.random() * 5.0;
        }
      }
    }

    // 婚B (bride) & 結B (groom) frequently ask nearby bunnies (including the player!) for wedding red packets!
    const isNewlywed = a.doll.config.id === 'bride' || a.doll.config.id === 'groom';
    const nearBoxingRing =
      boxingRingCenter !== undefined &&
      Math.hypot(
        a.doll.root.position.x - boxingRingCenter.x,
        a.doll.root.position.z - boxingRingCenter.z
      ) < 4.5;
    const blockedByCatwalk =
      catwalkActive &&
      Math.hypot(a.doll.root.position.x - 19.3, a.doll.root.position.z) < 13.5;
    if (
      isNewlywed &&
      !blockedByCatwalk &&
      !a.talkingToPlayer &&
      !a.giftingWithPlayer &&
      a.giftReactionTimer <= 0 &&
      !a.photoPoseActive &&
      !a.chapelDutyActive &&
      !nearBoxingRing &&
      !a.isNpcDriving &&
      !a.isNpcBiking &&
      !a.isOnBus &&
      !a.isOnOutdoorRide &&
      !a.vehicleTransition &&
      !a.inRingMatch &&
      a.ringState === 'none' &&
      a.bbqState === 'none' &&
      a.plazaBenchState === 'none' &&
      a.interactionMode === 'none' &&
      a.laiseeTimer <= 0 &&
      a.laiseeCooldown <= 0
    ) {
      let nearestTarget: RabbitActor | null = null;
      let bestDist = 4.6;
      for (let k = 0; k < rabbits.length; k++) {
        if (k === i) continue;
        const other = rabbits[k];
        if (other.doll.config.id === 'bride' || other.doll.config.id === 'groom') continue;
        if (
          other.indoorRoom !== null ||
          other.homeRoutine !== 'out' ||
          other.isInCatwalkEvent ||
          other.isInFounderPatrolEvent ||
          other.isInLeungKickEvent ||
          other.isNpcDriving ||
          other.isNpcBiking ||
          other.isOnBus ||
          other.isOnOutdoorRide ||
          other.inRingMatch
        )
          continue;
        const d = a.doll.root.position.distanceTo(other.doll.root.position);
        if (d < bestDist) {
          bestDist = d;
          nearestTarget = other;
        }
      }
      if (nearestTarget) {
        a.laiseeTimer = 3.8 + Math.random() * 1.4;
        a.laiseeTargetPos = nearestTarget.doll.root.position;
        const tr = t();
        const askLine = tr.laiseeAskLines[Math.floor(Math.random() * tr.laiseeAskLines.length)];
        a.dialogueCloud.showTemporaryLine(askLine, a.laiseeTimer);
        if (nearestTarget !== rabbits[activeIndex]) {
          const replyLine =
            tr.laiseeReplyLines[Math.floor(Math.random() * tr.laiseeReplyLines.length)];
          nearestTarget.dialogueCloud.showTemporaryLine(replyLine, 3.6);
        }
      }
    }
  }

  // Naughty rabbits holding soft-serve ice cream occasionally sneak up and SPLAT it onto another bunny's face!
  if (iceCreamPrankGlobalCooldown > 0) {
    iceCreamPrankGlobalCooldown = Math.max(0, iceCreamPrankGlobalCooldown - dt);
  }
  if (iceCreamPrankGlobalCooldown <= 0) {
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const prankster = rabbits[i];
      if (
        !NAUGHTY_ICE_CREAM_PRANKSTERS.has(prankster.doll.config.id) ||
        prankster.walkTreatKind !== 'iceCream' ||
        prankster.walkTreatTimer < 4.5 ||
        prankster.iceCreamPrankTarget !== null ||
        prankster.iceCreamPrankCooldown > 0 ||
        prankster.staysAtHome ||
        prankster.talkingToPlayer ||
        prankster.giftingWithPlayer ||
        prankster.photoPoseActive ||
        prankster.isNpcDriving ||
        prankster.isNpcBiking ||
        prankster.isOnBus ||
        prankster.isOnOutdoorRide ||
        prankster.indoorRoom !== null ||
        prankster.homeRoutine !== 'out' ||
        prankster.plazaBenchState !== 'none' ||
        prankster.bbqState !== 'none' ||
        prankster.parkState !== 'none' ||
        prankster.pondState !== 'none' ||
        prankster.knockedDownTimer > 0 ||
        prankster.pushTimer > 0 ||
        prankster.interactionMode !== 'none' ||
        prankster.isInStallEvent ||
        prankster.isInCatwalkEvent ||
        prankster.isInFounderPatrolEvent ||
        prankster.isInLeungKickEvent
      ) {
        continue;
      }

      let bestVictim: RabbitActor | null = null;
      let bestDist = 6.2;
      for (let j = 0; j < rabbits.length; j++) {
        if (j === i) continue;
        const cand = rabbits[j];
        if (
          cand.iceCreamFaceTimer > 0 ||
          cand.staysAtHome ||
          cand.talkingToPlayer ||
          cand.giftingWithPlayer ||
          cand.photoPoseActive ||
          cand.isNpcDriving ||
          cand.isNpcBiking ||
          cand.isOnBus ||
          cand.isOnOutdoorRide ||
          cand.indoorRoom !== null ||
          cand.homeRoutine !== 'out' ||
          cand.vehicleTransition !== null ||
          cand.inRingMatch ||
          cand.plazaBenchState !== 'none' ||
          cand.parkState !== 'none' ||
          cand.knockedDownTimer > 0 ||
          cand.clothingStallServingPlayer ||
          cand.clothingStallServingLeung ||
          cand.isInStallEvent ||
          cand.isInCatwalkEvent ||
          cand.isInFounderPatrolEvent ||
          cand.isInLeungKickEvent
        ) {
          continue;
        }
        const d = prankster.doll.root.position.distanceTo(cand.doll.root.position);
        if (d < bestDist) {
          bestDist = d;
          bestVictim = cand;
        }
      }
      if (bestVictim && Math.random() < 0.48) {
        prankster.iceCreamPrankTarget = bestVictim;
        prankster.iceCreamPrankTimer = 4.6;
        prankster.dialogueCloud.showTemporaryLine(
          getLocale() === 'zh-TW' ? '嘿嘿… 睇我整蠱你先！😈🍦' : 'Hehe… watch this sneaky trick! 😈🍦',
          2.2
        );
        iceCreamPrankGlobalCooldown = 12;
        break;
      }
    }
  }

  for (let i = 0; i < rabbits.length; i++) {
    if (i === activeIndex) continue;
    const a = rabbits[i];
    if (
      a.staysAtHome ||
      a.talkingToPlayer ||
      a.giftingWithPlayer ||
      a.giftReactionTimer > 0 ||
      a.photoPoseActive ||
      a.isNpcDriving ||
      a.isNpcBiking ||
      a.isOnBus ||
      a.isOnOutdoorRide ||
      a.isRepairingLamp ||
      a.isReplacingBbqFood ||
      a.isInStallEvent ||
      a.isInCatwalkEvent ||
      a.isInFounderPatrolEvent ||
      a.isInLeungKickEvent ||
      a.indoorRoom !== null ||
      a.isWalkingToIndoorDoor ||
      a.homeRoutine !== 'out' ||
      a.vehicleTransition !== null ||
      a.inRingMatch ||
      a.bbqState !== 'none' ||
      a.pondState !== 'none' ||
      a.mulledWineState !== 'none' ||
      a.clothingStallState !== 'none' ||
      a.treatShopState !== 'none' ||
      a.walkTreatKind !== null ||
      a.plazaBenchState !== 'none' ||
      a.laiseeTimer > 0 ||
      a.knockedDownTimer > 0 ||
      a.pushTimer > 0 ||
      a.interactionMode !== 'none' ||
      a.interactionCooldown > 0
    ) {
      continue;
    }

    for (let j = i + 1; j < rabbits.length; j++) {
      if (j === activeIndex) continue;
      const b = rabbits[j];
      if (
        b.staysAtHome ||
        b.talkingToPlayer ||
        b.giftingWithPlayer ||
        b.giftReactionTimer > 0 ||
        b.photoPoseActive ||
        b.isNpcDriving ||
        b.isNpcBiking ||
        b.isOnBus ||
        b.isOnOutdoorRide ||
        b.isRepairingLamp ||
        b.isReplacingBbqFood ||
        b.isInStallEvent ||
        b.isInCatwalkEvent ||
        b.isInFounderPatrolEvent ||
        b.isInLeungKickEvent ||
        b.indoorRoom !== null ||
        b.isWalkingToIndoorDoor ||
        b.homeRoutine !== 'out' ||
        b.vehicleTransition !== null ||
        b.inRingMatch ||
        b.bbqState !== 'none' ||
        b.pondState !== 'none' ||
        b.mulledWineState !== 'none' ||
        b.clothingStallState !== 'none' ||
        b.treatShopState !== 'none' ||
        b.walkTreatKind !== null ||
        b.plazaBenchState !== 'none' ||
        b.laiseeTimer > 0 ||
        b.knockedDownTimer > 0 ||
        b.pushTimer > 0 ||
        b.interactionMode !== 'none' ||
        b.interactionCooldown > 0
      ) {
        continue;
      }

      const dist = a.doll.root.position.distanceTo(b.doll.root.position);
      if (dist < 2.75) {
        const roll = Math.random();
        if (roll < 0.34) {
          // Cheeky bunny shove! Knock the other bunny flat onto the grass!
          if (Math.random() < 0.5) {
            triggerBunnyShove(a, b);
          } else {
            triggerBunnyShove(b, a);
          }
          break;
        }

        const mode: RabbitInteractionMode = roll < 0.68 ? 'hug' : 'fight';
        const duration = mode === 'hug' ? 4.0 + Math.random() * 1.4 : 3.4 + Math.random() * 1.2;

        a.interactionMode = mode;
        b.interactionMode = mode;
        a.partner = b;
        b.partner = a;
        a.interactionTimer = duration;
        b.interactionTimer = duration;

        const tr = t();
        const pool = mode === 'hug' ? tr.hugLines : tr.fightLines;
        const [lineA, lineB] = pool[Math.floor(Math.random() * pool.length)];
        a.dialogueCloud.showTemporaryLine(lineA, duration);
        b.dialogueCloud.showTemporaryLine(lineB, duration);
        break;
      }
    }
  }
}

const GRAVITY = 22;

const AVOID_ANGLE_OFFSETS = [
  0.38, -0.38, // ±22°
  0.78, -0.78, // ±45°
  1.22, -1.22, // ±70°
  1.66, -1.66, // ±95°
  2.12, -2.12, // ±121°
  2.62, -2.62, // ±150°
];

const STALL_DETOUR_MIN_X = CHRISTMAS_STALL.x - 4.7;
const STALL_DETOUR_MAX_X = CHRISTMAS_STALL.x + 5.1;
const STALL_DETOUR_MIN_Z = CHRISTMAS_STALL.z - 1.35;
const STALL_DETOUR_MAX_Z = CHRISTMAS_STALL.z + 1.65;
const STALL_DETOUR_WEST_X = CHRISTMAS_STALL.x - 5.3;
const STALL_DETOUR_EAST_X = CHRISTMAS_STALL.x + 5.35;
const STALL_DETOUR_NORTH_Z = CHRISTMAS_STALL.z - 1.9;
const STALL_DETOUR_SOUTH_Z = CHRISTMAS_STALL.z + 2.1;

function segmentIntersectsAABB(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): boolean {
  let tMin = 0;
  let tMax = 1;
  const dx = x1 - x0;
  const dz = z1 - z0;

  if (Math.abs(dx) < 1e-6) {
    if (x0 < minX || x0 > maxX) return false;
  } else {
    let tx1 = (minX - x0) / dx;
    let tx2 = (maxX - x0) / dx;
    if (tx1 > tx2) {
      const tmp = tx1;
      tx1 = tx2;
      tx2 = tmp;
    }
    tMin = Math.max(tMin, tx1);
    tMax = Math.min(tMax, tx2);
    if (tMin > tMax) return false;
  }

  if (Math.abs(dz) < 1e-6) {
    if (z0 < minZ || z0 > maxZ) return false;
  } else {
    let tz1 = (minZ - z0) / dz;
    let tz2 = (maxZ - z0) / dz;
    if (tz1 > tz2) {
      const tmp = tz1;
      tz1 = tz2;
      tz2 = tmp;
    }
    tMin = Math.max(tMin, tz1);
    tMax = Math.min(tMax, tz2);
    if (tMin > tMax) return false;
  }

  return tMax >= 0 && tMin <= 1;
}

function isChristmasStallBlocking(posY: number, colliders: CircleCollider[]): boolean {
  if (posY > getTerrainHeight(CHRISTMAS_STALL.x, CHRISTMAS_STALL.z) + 3.0) {
    return false;
  }
  for (let i = 0; i < colliders.length; i++) {
    const col = colliders[i];
    if (col.disabled) continue;
    if (
      Math.abs(col.x - CHRISTMAS_STALL.x) < 0.2 &&
      Math.abs(col.z - CHRISTMAS_STALL.z) < 0.2
    ) {
      return true;
    }
  }
  return false;
}

function getChristmasStallDetourTarget(
  actor: RabbitActor,
  targetX: number,
  targetZ: number,
  colliders: CircleCollider[]
): [number, number] | null {
  const pos = actor.doll.root.position;
  if (!isChristmasStallBlocking(pos.y, colliders)) return null;
  if (
    !segmentIntersectsAABB(
      pos.x,
      pos.z,
      targetX,
      targetZ,
      STALL_DETOUR_MIN_X,
      STALL_DETOUR_MAX_X,
      STALL_DETOUR_MIN_Z,
      STALL_DETOUR_MAX_Z
    )
  ) {
    return null;
  }

  // Pick the shorter end of the stall (west past the snowman, or east past the Christmas tree),
  // with strong hysteresis toward the already-committed side so rabbits never oscillate.
  const midZ = CHRISTMAS_STALL.z;
  let westCost =
    Math.hypot(pos.x - STALL_DETOUR_WEST_X, pos.z - midZ) +
    Math.hypot(targetX - STALL_DETOUR_WEST_X, targetZ - midZ);
  let eastCost =
    Math.hypot(pos.x - STALL_DETOUR_EAST_X, pos.z - midZ) +
    Math.hypot(targetX - STALL_DETOUR_EAST_X, targetZ - midZ);

  if (actor.avoidTimer > 0 && actor.avoidSide !== 0) {
    if (actor.avoidSide < 0) westCost -= 3.5;
    else eastCost -= 3.5;
  }

  const goWest = westCost <= eastCost;
  actor.avoidSide = goWest ? -1 : 1;
  actor.avoidTimer = Math.max(actor.avoidTimer, 1.8);
  const sideX = goWest ? STALL_DETOUR_WEST_X : STALL_DETOUR_EAST_X;

  if (pos.x > STALL_DETOUR_MIN_X - 0.1 && pos.x < STALL_DETOUR_MAX_X + 0.1) {
    // Still in front of or behind the stall: walk out to the clear corner on the current side first
    const cornerZ = pos.z < CHRISTMAS_STALL.z ? STALL_DETOUR_NORTH_Z : STALL_DETOUR_SOUTH_Z;
    return [sideX, cornerZ];
  }

  // Already cleared the X span: walk past the stall toward the target's Z side
  const passZ = targetZ < CHRISTMAS_STALL.z ? STALL_DETOUR_NORTH_Z : STALL_DETOUR_SOUTH_Z;
  return [sideX, passZ];
}

function measureObstacleClearance(
  x: number,
  y: number,
  z: number,
  dirX: number,
  dirZ: number,
  maxLookahead: number,
  agentRadius: number,
  colliders: CircleCollider[]
): number {
  const stepSize = 0.45;
  for (let d = 0.45; d <= maxLookahead + 0.001; d += stepSize) {
    const sampleDist = Math.min(d, maxLookahead);
    const px = x + dirX * sampleDist;
    const pz = z + dirZ * sampleDist;
    for (let i = 0; i < colliders.length; i++) {
      const col = colliders[i];
      if (col.disabled) continue;
      if (col.height !== undefined && y > getTerrainHeight(col.x, col.z) + col.height) {
        continue;
      }
      const minDist = col.radius + agentRadius + 0.08;
      const dx = px - col.x;
      const dz = pz - col.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        // If we are already touching this collider at the start of the ray, allow rays
        // that move away or tangentially so the rabbit can slide cleanly around it.
        const startDx = x - col.x;
        const startDz = z - col.z;
        const startDistSq = startDx * startDx + startDz * startDz;
        if (
          sampleDist <= 0.5 &&
          startDistSq < (minDist + 0.12) * (minDist + 0.12) &&
          startDx * dirX + startDz * dirZ >= -0.05 &&
          distSq >= startDistSq - 0.01
        ) {
          continue;
        }
        return Math.max(0, sampleDist - stepSize);
      }
    }
    for (let i = 0; i < BALLOON_PAD_EXCLUSION_CIRCLES.length; i++) {
      const col = BALLOON_PAD_EXCLUSION_CIRCLES[i];
      if (col.height !== undefined && y > getTerrainHeight(col.x, col.z) + col.height) {
        continue;
      }
      const minDist = col.radius + agentRadius + 0.08;
      const dx = px - col.x;
      const dz = pz - col.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const startDx = x - col.x;
        const startDz = z - col.z;
        const startDistSq = startDx * startDx + startDz * startDz;
        if (
          sampleDist <= 0.5 &&
          startDistSq < (minDist + 0.12) * (minDist + 0.12) &&
          startDx * dirX + startDz * dirZ >= -0.05 &&
          distSq >= startDistSq - 0.01
        ) {
          continue;
        }
        return Math.max(0, sampleDist - stepSize);
      }
    }
    if (sampleDist >= maxLookahead) break;
  }
  return maxLookahead;
}

/**
 * Moves a rabbit toward (targetX, targetZ) while smoothly steering around wide obstacles
 * such as the Christmas stall, cottages, chapel, gym, and trees.
 * Returns the actual horizontal speed achieved this frame.
 */
export function stepRabbitTowardTarget(
  actor: RabbitActor,
  targetX: number,
  targetZ: number,
  speed: number,
  dt: number,
  turnRate: number,
  colliders: CircleCollider[],
  actorRadius = 0.45
): number {
  const pos = actor.doll.root.position;
  const detour = getChristmasStallDetourTarget(actor, targetX, targetZ, colliders);
  const steerX = detour ? detour[0] : targetX;
  const steerZ = detour ? detour[1] : targetZ;

  const dx = steerX - pos.x;
  const dz = steerZ - pos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) return 0;

  const baseAngle = Math.atan2(dx, dz);
  const straightX = dx / dist;
  const straightZ = dz / dist;
  const lookahead = Math.min(4.2, Math.max(0.85, dist - 0.25));
  const straightClear = measureObstacleClearance(
    pos.x,
    pos.y,
    pos.z,
    straightX,
    straightZ,
    lookahead,
    actorRadius,
    colliders
  );

  let moveX = straightX;
  let moveZ = straightZ;

  if (straightClear >= lookahead - 0.01 && actor.navStuckTimer < 0.55) {
    actor.avoidTimer = Math.max(0, actor.avoidTimer - dt);
    if (actor.avoidTimer <= 0 && !detour) {
      actor.avoidSide = 0;
    }
  } else {
    let bestScore = -Infinity;
    let bestOffset = 0;
    let bestX = straightX;
    let bestZ = straightZ;
    const probeDist = Math.min(5.5, Math.max(3.0, dist));

    for (let i = 0; i < AVOID_ANGLE_OFFSETS.length; i++) {
      const offset = AVOID_ANGLE_OFFSETS[i];
      const candAngle = baseAngle + offset;
      const cx = Math.sin(candAngle);
      const cz = Math.cos(candAngle);
      const clear = measureObstacleClearance(
        pos.x,
        pos.y,
        pos.z,
        cx,
        cz,
        probeDist,
        actorRadius,
        colliders
      );
      const sideBonus = actor.avoidSide !== 0 && Math.sign(offset) === actor.avoidSide ? 3.2 : 0;
      const score = clear * 2.2 - Math.abs(offset) * 1.05 + sideBonus;
      if (score > bestScore) {
        bestScore = score;
        bestOffset = offset;
        bestX = cx;
        bestZ = cz;
      }
    }

    if (actor.navStuckTimer > 0.55 && bestScore < 1.5) {
      const side = actor.avoidSide !== 0 ? actor.avoidSide : 1;
      const escapeAngle = baseAngle + side * 1.65;
      bestX = Math.sin(escapeAngle);
      bestZ = Math.cos(escapeAngle);
      bestOffset = side * 1.65;
    }

    actor.avoidSide = Math.sign(bestOffset) || actor.avoidSide || 1;
    actor.avoidTimer = 1.8;
    moveX = bestX;
    moveZ = bestZ;
  }

  const prevX = pos.x;
  const prevZ = pos.z;
  const step = Math.min(dist, speed * dt);
  pos.x += moveX * step;
  pos.z += moveZ * step;
  resolveCircleCollisions(pos, actorRadius, colliders);
  if (actor.flyTimer <= 0) {
    resolveBalloonPadExclusion(pos, actorRadius);
  }

  const moved = Math.hypot(pos.x - prevX, pos.z - prevZ);
  if (step > 1e-4 && moved < step * 0.25) {
    actor.navStuckTimer += dt;
    if (actor.navStuckTimer > 2.2) {
      actor.avoidSide = actor.avoidSide !== 0 ? -actor.avoidSide : 1;
      actor.avoidTimer = 2.2;
      actor.navStuckTimer = 0.6;
    }
  } else {
    actor.navStuckTimer = Math.max(0, actor.navStuckTimer - dt * 1.5);
  }

  const moveYaw = Math.atan2(moveX, moveZ);
  const diff = Math.atan2(
    Math.sin(moveYaw - actor.doll.root.rotation.y),
    Math.cos(moveYaw - actor.doll.root.rotation.y)
  );
  actor.doll.root.rotation.y += diff * (1 - Math.exp(-turnRate * dt));

  return moved / Math.max(dt, 1e-4);
}

export interface AgentNavState {
  avoidSide: number;
  avoidTimer: number;
  navStuckTimer: number;
}

/**
 * Moves a non-rabbit humanoid agent (e.g. 王柏然 / 梁敏嬋) toward (targetX, targetZ)
 * while smoothly steering around cottages, bridges, railings, stalls, trees, and balloon pads.
 * Returns the actual horizontal speed achieved this frame.
 */
export function stepAgentTowardTarget(
  root: THREE.Object3D,
  nav: AgentNavState,
  targetX: number,
  targetZ: number,
  speed: number,
  dt: number,
  turnRate: number,
  colliders: CircleCollider[],
  agentRadius = 0.45,
  excludeBalloonPads = true
): number {
  const pos = root.position;
  const dx = targetX - pos.x;
  const dz = targetZ - pos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) return 0;

  const baseAngle = Math.atan2(dx, dz);
  const straightX = dx / dist;
  const straightZ = dz / dist;
  const lookahead = Math.min(4.2, Math.max(0.85, dist - 0.25));
  const straightClear = measureObstacleClearance(
    pos.x,
    pos.y,
    pos.z,
    straightX,
    straightZ,
    lookahead,
    agentRadius,
    colliders
  );

  let moveX = straightX;
  let moveZ = straightZ;

  if (straightClear >= lookahead - 0.01 && nav.navStuckTimer < 0.55) {
    nav.avoidTimer = Math.max(0, nav.avoidTimer - dt);
    if (nav.avoidTimer <= 0) {
      nav.avoidSide = 0;
    }
  } else {
    let bestScore = -Infinity;
    let bestOffset = 0;
    let bestX = straightX;
    let bestZ = straightZ;
    const probeDist = Math.min(5.5, Math.max(3.0, dist));

    for (let i = 0; i < AVOID_ANGLE_OFFSETS.length; i++) {
      const offset = AVOID_ANGLE_OFFSETS[i];
      const candAngle = baseAngle + offset;
      const cx = Math.sin(candAngle);
      const cz = Math.cos(candAngle);
      const clear = measureObstacleClearance(
        pos.x,
        pos.y,
        pos.z,
        cx,
        cz,
        probeDist,
        agentRadius,
        colliders
      );
      const sideBonus = nav.avoidSide !== 0 && Math.sign(offset) === nav.avoidSide ? 3.2 : 0;
      const score = clear * 2.2 - Math.abs(offset) * 1.05 + sideBonus;
      if (score > bestScore) {
        bestScore = score;
        bestOffset = offset;
        bestX = cx;
        bestZ = cz;
      }
    }

    if (nav.navStuckTimer > 0.55 && bestScore < 1.5) {
      const side = nav.avoidSide !== 0 ? nav.avoidSide : 1;
      const escapeAngle = baseAngle + side * 1.65;
      bestX = Math.sin(escapeAngle);
      bestZ = Math.cos(escapeAngle);
      bestOffset = side * 1.65;
    }

    nav.avoidSide = Math.sign(bestOffset) || nav.avoidSide || 1;
    nav.avoidTimer = 1.8;
    moveX = bestX;
    moveZ = bestZ;
  }

  const prevX = pos.x;
  const prevZ = pos.z;
  const step = Math.min(dist, speed * dt);
  pos.x += moveX * step;
  pos.z += moveZ * step;
  resolveCircleCollisions(pos, agentRadius, colliders);
  if (excludeBalloonPads) {
    resolveBalloonPadExclusion(pos, agentRadius);
  }

  const moved = Math.hypot(pos.x - prevX, pos.z - prevZ);
  if (step > 1e-4 && moved < step * 0.25) {
    nav.navStuckTimer += dt;
    if (nav.navStuckTimer > 2.2) {
      nav.avoidSide = nav.avoidSide !== 0 ? -nav.avoidSide : 1;
      nav.avoidTimer = 2.2;
      nav.navStuckTimer = 0.6;
    }
  } else {
    nav.navStuckTimer = Math.max(0, nav.navStuckTimer - dt * 1.5);
  }

  const moveYaw = Math.atan2(moveX, moveZ);
  const diff = Math.atan2(
    Math.sin(moveYaw - root.rotation.y),
    Math.cos(moveYaw - root.rotation.y)
  );
  root.rotation.y += diff * (1 - Math.exp(-turnRate * dt));

  return moved / Math.max(dt, 1e-4);
}

/**
 * Updates gentle AI wandering for non-player rabbit dolls so the village feels alive.
 */
export function updateAutonomousRabbit(
  actor: RabbitActor,
  dt: number,
  elapsed: number,
  colliders: CircleCollider[],
  bbqSpot?: THREE.Vector3,
  slidePath?: SlidePathData,
  thorStrike = false,
  playerPos?: THREE.Vector3,
  pondCallbacks?: PondActivityCallbacks,
  plazaBench?: PlazaBenchData
): void {
  const pos = actor.doll.root.position;
  if (actor.talkingToPlayer || actor.giftingWithPlayer || actor.giftReactionTimer > 0) {
    actor.velocity.set(0, 0, 0);
    if (playerPos) {
      const dx = playerPos.x - pos.x;
      const dz = playerPos.z - pos.z;
      if (Math.hypot(dx, dz) > 0.05) {
        const targetYaw = Math.atan2(dx, dz);
        const diff = Math.atan2(
          Math.sin(targetYaw - actor.doll.root.rotation.y),
          Math.cos(targetYaw - actor.doll.root.rotation.y)
        );
        actor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
      }
    }

    if (actor.giftReactionTimer > 0) {
      actor.giftReactionTimer = Math.max(0, actor.giftReactionTimer - dt);
    }
    if (actor.giftReactionHopTimer > 0) {
      actor.giftReactionHopTimer = Math.max(0, actor.giftReactionHopTimer - dt);
      if (actor.giftReactionHopTimer === 0 && actor.isGrounded && actor.snackEatTimer <= 0) {
        actor.verticalVelocity = 3.2;
        actor.isGrounded = false;
      }
    }
    if (actor.snackEatTimer > 0) {
      actor.snackEatTimer = Math.max(0, actor.snackEatTimer - dt);
      if (actor.snackEatTimer === 0) {
        cancelRabbitSnackEat(actor);
        if (actor.isGrounded) {
          actor.verticalVelocity = 3.0;
          actor.isGrounded = false;
        }
      }
    }

    // Allow happy little reaction hops while chatting or receiving gifts!
    const groundY = actor.staysAtHome ? actor.homePos.y : getTerrainHeight(pos.x, pos.z);
    let justLanded = false;
    if (!actor.isGrounded || actor.verticalVelocity > 0) {
      actor.verticalVelocity -= GRAVITY * dt;
      pos.y += actor.verticalVelocity * dt;
      if (pos.y <= groundY) {
        pos.y = groundY;
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
        justLanded = true;
      }
    } else {
      pos.y = groundY;
    }

    const isSnackEating = actor.snackEatTimer > 0 && !actor.snackEatIsDrink;
    const isSnackDrinking = actor.snackEatTimer > 0 && actor.snackEatIsDrink;
    const snackEatProgress =
      isSnackEating && actor.snackEatDuration > 0
        ? 1 - actor.snackEatTimer / actor.snackEatDuration
        : 0;
    const walkTreatProgress =
      actor.walkTreatKind !== null && actor.walkTreatDuration > 0
        ? 1 - actor.walkTreatTimer / actor.walkTreatDuration
        : 0;
    const giftExpression =
      actor.giftReactionTimer > 0
        ? 'happy'
        : actor.giftingWithPlayer
          ? 'blush'
          : undefined;

    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: 0,
      maxSpeed: 1,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      expression: giftExpression,
      eating: isSnackEating,
      eatProgress: snackEatProgress,
      drinkingMulledWine: isSnackDrinking,
      walkTreat: actor.walkTreatKind,
      walkTreatProgress,
    });
    return;
  }
  if (actor.photoPoseActive) {
    const dx = actor.photoPoseTarget.x - pos.x;
    const dz = actor.photoPoseTarget.z - pos.z;
    const dist = Math.hypot(dx, dz);
    let poseSpeed = 0;

    if (!actor.photoPoseArrived && dist > 0.2) {
      const speed = dist > 14 ? 7.6 : dist > 5 ? 4.8 : 3.2;
      poseSpeed = speed;
      stepRabbitTowardTarget(
        actor,
        actor.photoPoseTarget.x,
        actor.photoPoseTarget.z,
        speed,
        dt,
        10,
        colliders
      );
    } else {
      actor.photoPoseArrived = true;
      pos.x = THREE.MathUtils.lerp(pos.x, actor.photoPoseTarget.x, 1 - Math.exp(-12 * dt));
      pos.z = THREE.MathUtils.lerp(pos.z, actor.photoPoseTarget.z, 1 - Math.exp(-12 * dt));
      const diff = Math.atan2(
        Math.sin(actor.photoPoseYaw - actor.doll.root.rotation.y),
        Math.cos(actor.photoPoseYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-12 * dt));
    }

    const groundY = getTerrainHeight(pos.x, pos.z);
    let justLanded = false;
    if (!actor.isGrounded || actor.verticalVelocity > 0 || pos.y > groundY + 0.005) {
      actor.verticalVelocity -= GRAVITY * dt;
      pos.y += actor.verticalVelocity * dt;
      if (pos.y <= groundY) {
        pos.y = groundY;
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
        justLanded = true;
      }
    } else {
      pos.y = groundY;
    }

    const isCouple = actor.doll.config.id === 'bride' || actor.doll.config.id === 'groom';
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: poseSpeed,
      maxSpeed: 4.8,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      expression: actor.photoPoseArrived ? (isCouple ? 'blush' : 'happy') : 'happy',
    });
    return;
  }

  // --- Autonomous Personal Home Routine (Inside / Walking Home / Relaxing in Yard) ---
  if (actor.homeRoutine === 'atHomeInside') {
    actor.velocity.set(0, 0, 0);
    actor.doll.root.visible = false;
    actor.doll.root.position.copy(actor.currentHomeDoorPos);
    return;
  }

  if (actor.homeRoutine === 'walkingHome') {
    const targetDoor = actor.currentHomeDoorPos;
    const dx = targetDoor.x - pos.x;
    const dz = targetDoor.z - pos.z;
    const dist = Math.hypot(dx, dz);
    const prevX = pos.x;
    const prevZ = pos.z;
    let walkSpeed = 0;

    if (dist > 1.15) {
      walkSpeed = dist > 16 ? 5.2 : 3.8;
      stepRabbitTowardTarget(actor, targetDoor.x, targetDoor.z, walkSpeed, dt, 9, colliders);
      const moved = Math.hypot(pos.x - prevX, pos.z - prevZ);
      const newDist = Math.hypot(targetDoor.x - pos.x, targetDoor.z - pos.z);
      if (moved < 0.25 * dt || (dist < 8.0 && newDist >= dist - 0.15 * dt)) {
        actor.homeWalkStuckTimer += dt;
      } else {
        actor.homeWalkStuckTimer = Math.max(0, actor.homeWalkStuckTimer - dt * 0.5);
      }
      if (actor.homeWalkStuckTimer > 6.5) {
        pos.copy(targetDoor);
        actor.homeWalkStuckTimer = 0;
      }
    }

    const arrivedDist = Math.hypot(targetDoor.x - pos.x, targetDoor.z - pos.z);
    if (arrivedDist <= 1.25) {
      const ownSpec = RABBIT_HOME_SPEC_BY_ID[actor.doll.config.id];
      const isTrespassing =
        !actor.isInHomeGathering &&
        actor.currentHomeTargetId !== null &&
        ownSpec !== undefined &&
        actor.currentHomeTargetId !== ownSpec.homeId;
      const bias = ownSpec?.homebodyBias ?? 0.55;
      const goInsideProb =
        actor.isInHomeGathering || isTrespassing
          ? 1.0
          : actor.doll.config.id === 'bluebell'
            ? 0.8
            : 0.64;
      actor.isWalkingToIndoorDoor = false;
      actor.homeWalkStuckTimer = 0;
      actor.homeLineTimer = 2.0 + Math.random() * 2.5;
      if (Math.random() < goInsideProb) {
        actor.homeRoutine = 'atHomeInside';
        actor.indoorRoom = 'rabbitHome';
        actor.homeRoutineTimer =
          actor.doll.config.id === 'chloe'
            ? 18 + Math.random() * 10
            : 36 + bias * 40 + Math.random() * 20;
        actor.doll.root.position.copy(targetDoor);
        actor.doll.root.visible = false;
        return;
      } else {
        actor.homeRoutine = 'atHomeYard';
        actor.homeRoutineTimer =
          actor.doll.config.id === 'chloe'
            ? 14 + Math.random() * 8
            : 26 + bias * 28 + Math.random() * 16;
      }
    }

    const groundY = getTerrainHeight(pos.x, pos.z);
    pos.y = groundY;
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: walkSpeed,
      maxSpeed: 5.0,
      verticalVelocity: 0,
      isGrounded: true,
      justLanded: false,
    });
    return;
  }

  if (actor.homeRoutine === 'atHomeYard') {
    const spec = RABBIT_HOME_SPEC_BY_ID[actor.doll.config.id];
    const dx = actor.houseYardPos.x - pos.x;
    const dz = actor.houseYardPos.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.35) {
      const sp = 3.0;
      const prevX = pos.x;
      const prevZ = pos.z;
      stepRabbitTowardTarget(actor, actor.houseYardPos.x, actor.houseYardPos.z, sp, dt, 9, colliders);
      const moved = Math.hypot(pos.x - prevX, pos.z - prevZ);
      const newDist = Math.hypot(actor.houseYardPos.x - pos.x, actor.houseYardPos.z - pos.z);
      if (moved < 0.25 * dt || newDist >= dist - 0.15 * dt) {
        actor.homeWalkStuckTimer += dt;
      } else {
        actor.homeWalkStuckTimer = Math.max(0, actor.homeWalkStuckTimer - dt * 0.5);
      }
      if (actor.homeWalkStuckTimer > 4.5) {
        pos.copy(actor.houseYardPos);
        actor.homeWalkStuckTimer = 0;
      }
      pos.y = getTerrainHeight(pos.x, pos.z);
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: sp,
        maxSpeed: 3.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
      });
      return;
    }
    actor.homeWalkStuckTimer = 0;

    const ownerProf = spec ? getRabbitHomeOwnerProfile(spec, actor.doll.config.id) : null;
    const yardAnim = ownerProf?.yardAnim ?? 'sitting';
    const yardSeated = yardAnim === 'sitting' || yardAnim === 'typing' || yardAnim === 'eating';
    pos.x = THREE.MathUtils.lerp(pos.x, actor.houseYardPos.x, 1 - Math.exp(-8 * dt));
    pos.z = THREE.MathUtils.lerp(pos.z, actor.houseYardPos.z, 1 - Math.exp(-8 * dt));
    pos.y = getTerrainHeight(pos.x, pos.z) - (yardSeated ? actor.doll.getSeatedRootOffset() : 0);
    const diff = Math.atan2(
      Math.sin(actor.houseYardYaw - actor.doll.root.rotation.y),
      Math.cos(actor.houseYardYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;

    applyHomeActivityAnimation(actor, yardAnim, dt, elapsed);

    actor.homeLineTimer -= dt;
    if (actor.homeLineTimer <= 0 && ownerProf) {
      const lines = getLocale() === 'zh-TW' ? ownerProf.yardLinesZh : ownerProf.yardLinesEn;
      if (lines.length > 0) {
        const line = lines[actor.homeLineIndex % lines.length];
        actor.homeLineIndex = (actor.homeLineIndex + 1) % lines.length;
        actor.dialogueCloud.showTemporaryLine(line, 4.4);
      }
      actor.homeLineTimer = 7.5 + Math.random() * 4.5;
    }
    return;
  }

  if (actor.staysAtHome) {
    const isClothingShopkeeper = actor.doll.config.id === 'chloe';
    const dx = actor.homePos.x - pos.x;
    const dz = actor.homePos.z - pos.z;
    const dist = Math.hypot(dx, dz);
    let returnSpeed = 0;
    const isPouring = !isClothingShopkeeper && actor.noelPourTimer > 0;
    if (isPouring) {
      actor.noelPourTimer = Math.max(0, actor.noelPourTimer - dt);
      actor.doll.setMulledWinePitcherVisible(true);
      if (actor.noelPourTimer <= 0) {
        actor.noelPourTargetPos = null;
        actor.doll.setMulledWinePitcherVisible(false);
      }
    }

    if (dist > 0.25) {
      returnSpeed = dist > 12 ? 6.5 : 4.2;
      if (isClothingShopkeeper) {
        actor.clothingStallState = 'walkingToSell';
        actor.clothingStallSpotTarget.copy(actor.homePos);
        actor.clothingStallTimer = 999999;
      }
      stepRabbitTowardTarget(actor, actor.homePos.x, actor.homePos.z, returnSpeed, dt, 10, colliders);
    } else {
      pos.x = actor.homePos.x;
      pos.z = actor.homePos.z;
      const desiredYaw = isClothingShopkeeper
        ? CLOTHING_STALL.rotY
        : isPouring && actor.noelPourTargetPos
          ? Math.atan2(actor.noelPourTargetPos.x - pos.x, actor.noelPourTargetPos.z - pos.z)
          : CHRISTMAS_STALL.rotY;
      const diff = Math.atan2(
        Math.sin(desiredYaw - actor.doll.root.rotation.y),
        Math.cos(desiredYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));

      if (isClothingShopkeeper) {
        actor.clothingStallTimer = 999999;
        if (actor.clothingStallState !== 'selling') {
          actor.clothingStallState = 'selling';
          actor.clothingStallLineTimer = 8.5 + Math.random() * 4.5;
          const openLines = t().clothingStall.chloeOpenLines;
          actor.dialogueCloud.showTemporaryLine(
            openLines[Math.floor(Math.random() * openLines.length)],
            4.4
          );
        } else {
          actor.clothingStallLineTimer -= dt;
          if (actor.clothingStallLineTimer <= 0) {
            actor.clothingStallLineTimer = 9.0 + Math.random() * 5.0;
            const sellLines = t().clothingStall.chloeSellLines;
            actor.dialogueCloud.showTemporaryLine(
              sellLines[Math.floor(Math.random() * sellLines.length)],
              4.5
            );
          }
        }
      }
    }

    const groundY = dist > 0.25 ? getTerrainHeight(pos.x, pos.z) : actor.homePos.y;
    let justLanded = false;
    if (!actor.isGrounded || actor.verticalVelocity > 0 || pos.y > groundY + 0.005) {
      actor.verticalVelocity -= GRAVITY * dt;
      pos.y += actor.verticalVelocity * dt;
      if (pos.y <= groundY) {
        pos.y = groundY;
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
        justLanded = true;
      }
    } else {
      pos.y = groundY;
    }

    actor.velocity.set(0, 0, 0);
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: returnSpeed,
      maxSpeed: 4.5,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      pouringMulledWine: isPouring && dist <= 0.35,
      expression: isClothingShopkeeper && dist <= 0.25 ? 'happy' : undefined,
    });
    return;
  }
  let horizontalSpeed = 0;

  // Kung Fu masters: 白色粗腳兔 (ribbonWhite) & 啡色粗腳兔 (ribbonTan) frequently perform Wong Fei-hung stances & flying kicks!
  const isKungFuMaster =
    actor.doll.config.id === 'ribbonWhite' || actor.doll.config.id === 'ribbonTan';

  if (
    isKungFuMaster &&
    actor.bbqState === 'none' &&
    actor.plazaBenchState === 'none' &&
    actor.pondState === 'none' &&
    actor.mulledWineState === 'none' &&
    actor.clothingStallState === 'none' &&
    actor.treatShopState === 'none' &&
    actor.walkTreatKind === null &&
    actor.interactionMode === 'none' &&
    !actor.inRingMatch &&
    actor.flyTimer <= 0 &&
    !actor.isNpcDriving &&
    !actor.isNpcBiking
  ) {
    if (actor.knockedDownTimer > 0) {
    actor.knockedDownTimer = Math.max(0, actor.knockedDownTimer - dt);
    pos.x += actor.knockVelocity.x * dt;
    pos.z += actor.knockVelocity.z * dt;
    actor.knockVelocity.multiplyScalar(Math.exp((actor.isGrounded ? -5.5 : -1.0) * dt));
  } else if (!actor.isGrounded && actor.knockVelocity.lengthSq() > 0.04) {
    // Mid-air leap trajectory (e.g. jumping out of a high Ferris wheel capsule!)
    pos.x += actor.knockVelocity.x * dt;
    pos.z += actor.knockVelocity.z * dt;
    actor.knockVelocity.multiplyScalar(Math.exp(-0.75 * dt));
    horizontalSpeed = Math.hypot(actor.knockVelocity.x, actor.knockVelocity.z);
    if (horizontalSpeed > 0.15) {
      const targetYaw = Math.atan2(actor.knockVelocity.x, actor.knockVelocity.z);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
    }
  } else if (actor.pushTimer > 0) {
    actor.pushTimer = Math.max(0, actor.pushTimer - dt);
  } else if (actor.laiseeTimer > 0 && actor.laiseeTargetPos) {
    // Turn toward the target bunny and eagerly ask for 人情利是!
    const dx = actor.laiseeTargetPos.x - pos.x;
    const dz = actor.laiseeTargetPos.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.01) {
      const targetYaw = Math.atan2(dx, dz);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-9 * dt));
      if (dist > 1.7) {
        const chaseSpeed = 2.5;
        horizontalSpeed = stepRabbitTowardTarget(
          actor,
          actor.laiseeTargetPos.x,
          actor.laiseeTargetPos.z,
          chaseSpeed,
          dt,
          9,
          colliders
        );
      }
    }
  } else if (actor.kungfuPose !== 'none') {
      actor.kungfuTimer -= dt;
      if (actor.kungfuPose === 'stance' && actor.kungfuTimer <= 0) {
        // Transition from Wong Fei-hung stance straight into an epic Flying Kick!
        actor.kungfuPose = 'flyingKick';
        actor.kungfuTimer = 1.05;
        actor.verticalVelocity = 9.4;
        actor.isGrounded = false;
        const lines = t().kungfuKickLines;
        actor.dialogueCloud.showTemporaryLine(
          lines[Math.floor(Math.random() * lines.length)],
          2.6
        );
      } else if (actor.kungfuPose === 'flyingKick') {
        // Dash forward through the air during the flying kick!
        const kickSpeed = 5.4;
        pos.x += Math.sin(actor.doll.root.rotation.y) * kickSpeed * dt;
        pos.z += Math.cos(actor.doll.root.rotation.y) * kickSpeed * dt;
        horizontalSpeed = kickSpeed;
        if (actor.kungfuTimer <= 0) {
          actor.kungfuPose = 'none';
          actor.kungfuCooldown = 5.0 + Math.random() * 4.5;
        }
      }
    } else {
      actor.kungfuCooldown -= dt;
      if (actor.kungfuCooldown <= 0 && actor.isGrounded) {
        actor.kungfuPose = 'stance';
        actor.kungfuTimer = 1.45;
        const lines = t().kungfuStanceLines;
        actor.dialogueCloud.showTemporaryLine(
          lines[Math.floor(Math.random() * lines.length)],
          2.2
        );
      }
    }
  } else {
    actor.kungfuPose = 'none';
  }

  if (actor.knockedDownTimer > 0) {
    actor.knockedDownTimer = Math.max(0, actor.knockedDownTimer - dt);
    pos.x += actor.knockVelocity.x * dt;
    pos.z += actor.knockVelocity.z * dt;
    actor.knockVelocity.multiplyScalar(Math.exp((actor.isGrounded ? -5.5 : -1.0) * dt));
  } else if (!actor.isGrounded && actor.knockVelocity.lengthSq() > 0.04) {
    // Mid-air leap trajectory (e.g. jumping out of a high Ferris wheel capsule!)
    pos.x += actor.knockVelocity.x * dt;
    pos.z += actor.knockVelocity.z * dt;
    actor.knockVelocity.multiplyScalar(Math.exp(-0.75 * dt));
    horizontalSpeed = Math.hypot(actor.knockVelocity.x, actor.knockVelocity.z);
    if (horizontalSpeed > 0.15) {
      const targetYaw = Math.atan2(actor.knockVelocity.x, actor.knockVelocity.z);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
    }
  } else if (actor.pushTimer > 0) {
    actor.pushTimer = Math.max(0, actor.pushTimer - dt);
  } else if (actor.laiseeTimer > 0 && actor.laiseeTargetPos) {
    // Turn toward the target bunny and eagerly ask for 人情利是!
    const dx = actor.laiseeTargetPos.x - pos.x;
    const dz = actor.laiseeTargetPos.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.01) {
      const targetYaw = Math.atan2(dx, dz);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-9 * dt));
      if (dist > 1.7) {
        const chaseSpeed = 2.5;
        horizontalSpeed = stepRabbitTowardTarget(
          actor,
          actor.laiseeTargetPos.x,
          actor.laiseeTargetPos.z,
          chaseSpeed,
          dt,
          9,
          colliders
        );
      }
    }
  } else if (actor.kungfuPose !== 'none') {
    // Pause normal wandering while showing off Kung Fu!
  } else if (actor.inRingMatch && actor.ringState === 'walkingTo') {
    // Walk unhurriedly over to the boxing ring instead of teleporting!
    const dx = actor.ringEntryPos.x - pos.x;
    const dz = actor.ringEntryPos.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.65) {
      actor.ringState = 'climbingIn';
      actor.ringAnimProgress = 0;
      actor.ringAnimStartPos.copy(pos);
    } else {
      const speed = 2.6;
      horizontalSpeed = speed;
      stepRabbitTowardTarget(
        actor,
        actor.ringEntryPos.x,
        actor.ringEntryPos.z,
        speed,
        dt,
        7,
        colliders
      );
    }
  } else if (actor.inRingMatch && actor.ringState === 'climbingIn') {
    actor.ringAnimProgress += dt / 0.55;
    const p = Math.min(1, actor.ringAnimProgress);
    const eased = p * p * (3 - 2 * p);
    pos.lerpVectors(actor.ringAnimStartPos, actor.ringCornerPos, eased);
    pos.y += Math.sin(p * Math.PI) * 0.95;
    const dx = actor.ringCornerPos.x - actor.ringAnimStartPos.x;
    const dz = actor.ringCornerPos.z - actor.ringAnimStartPos.z;
    if (Math.hypot(dx, dz) > 0.01) {
      const targetYaw = Math.atan2(dx, dz);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
    }
    if (actor.ringAnimProgress >= 1) {
      pos.copy(actor.ringCornerPos);
      actor.ringState = 'fighting';
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
      // Once both bunnies have arrived on the canvas, begin the bout!
      const partner = actor.partner;
      if (partner && partner.inRingMatch && partner.ringState === 'fighting' && actor.interactionMode === 'none') {
        const duration = 9.5 + Math.random() * 3.0;
        actor.interactionMode = 'fight';
        partner.interactionMode = 'fight';
        actor.interactionTimer = duration;
        partner.interactionTimer = duration;
        const tr = t();
        const isWedding =
          actor.doll.config.id === 'groom' ||
          actor.doll.config.id === 'bride' ||
          partner.doll.config.id === 'groom' ||
          partner.doll.config.id === 'bride';
        const pool = isWedding ? tr.ringWeddingLines : tr.ringKungfuLines;
        const [lineA, lineB] = pool[Math.floor(Math.random() * pool.length)];
        actor.dialogueCloud.showTemporaryLine(lineA, 5.5);
        partner.dialogueCloud.showTemporaryLine(lineB, 5.5);
      }
    }
  } else if (actor.inRingMatch && actor.ringState === 'climbingOut') {
    actor.ringAnimProgress += dt / 0.55;
    const p = Math.min(1, actor.ringAnimProgress);
    const eased = p * p * (3 - 2 * p);
    pos.lerpVectors(actor.ringAnimStartPos, actor.ringEntryPos, eased);
    pos.y += Math.sin(p * Math.PI) * 0.85;
    const dx = actor.ringEntryPos.x - actor.ringAnimStartPos.x;
    const dz = actor.ringEntryPos.z - actor.ringAnimStartPos.z;
    if (Math.hypot(dx, dz) > 0.01) {
      const targetYaw = Math.atan2(dx, dz);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
    }
    if (actor.ringAnimProgress >= 1) {
      pos.copy(actor.ringEntryPos);
      actor.inRingMatch = false;
      actor.ringState = 'none';
      actor.homePos.copy(actor.ringEntryPos);
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
    }
  } else if (actor.inRingMatch && actor.ringState === 'fighting' && actor.interactionMode === 'none') {
    // Waiting in corner for opponent to finish walking over and climbing into the ring!
    if (actor.partner) {
      const pPos = actor.partner.doll.root.position;
      const targetYaw = Math.atan2(pPos.x - pos.x, pPos.z - pos.z);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
    }
  } else if (actor.parkState === 'walking') {
    const dx = actor.parkSpotTarget.x - pos.x;
    const dz = actor.parkSpotTarget.z - pos.z;
    const dist = Math.hypot(dx, dz);
    const arriveDist = actor.parkInvited ? 1.0 : 0.75;
    if (dist < arriveDist) {
      actor.parkInvited = false;
      actor.parkState = 'playing';
      if (actor.parkSpotKind === 'slide') {
        actor.slidePhase = 'climbing';
        actor.slideProgress = 0;
      }
      if (actor.parkSpotKind !== 'swing' || actor.parkSeatObject !== null) {
        const lines = t().parkNpcLines[actor.parkSpotKind];
        actor.dialogueCloud.showTemporaryLine(
          lines[Math.floor(Math.random() * lines.length)],
          4.6
        );
      }
    } else {
      const speed = actor.parkInvited ? 8.0 : 3.2;
      const turnRate = actor.parkInvited ? 13 : 7;
      horizontalSpeed = speed;
      stepRabbitTowardTarget(
        actor,
        actor.parkSpotTarget.x,
        actor.parkSpotTarget.z,
        speed,
        dt,
        turnRate,
        colliders
      );
    }
  } else if (actor.parkState === 'playing') {
    actor.parkTimer -= dt;
    if (actor.parkSpotKind === 'trampoline') {
      // Continuously BOING!! sky-high on the playground trampoline!
      pos.x = THREE.MathUtils.lerp(pos.x, actor.parkSpotTarget.x, 1 - Math.exp(-8 * dt));
      pos.z = THREE.MathUtils.lerp(pos.z, actor.parkSpotTarget.z, 1 - Math.exp(-8 * dt));
      if (actor.isGrounded) {
        actor.verticalVelocity = 15.8 + Math.random() * 2.4;
        actor.isGrounded = false;
      }
    } else if (actor.parkSeatObject) {
      // Smoothly sit onto the moving 3D Swing seat, Seesaw seat, or Spinning Merry-Go-Round!
      const seatOffset = actor.doll.getSeatedRootOffset();
      const seatWorldPos = new THREE.Vector3();
      const fwd = new THREE.Vector3();
      actor.parkSeatObject.getWorldDirection(fwd);
      const targetYaw = Math.atan2(fwd.x, fwd.z);
      if (actor.parkSpotKind === 'swing') {
        // Lock to full 3D seat transform (offset along seat local -Y so butt stays flush even upside-down!)
        actor.parkSeatObject.localToWorld(seatWorldPos.set(0, -seatOffset, 0));
        pos.copy(seatWorldPos);
        actor.parkSeatObject.getWorldQuaternion(actor.doll.root.quaternion);
      } else if (actor.parkSpotKind === 'spinner') {
        // Track spinning disk tightly so bunnies stay glued to the seat even at high speed
        actor.parkSeatObject.getWorldPosition(seatWorldPos);
        seatWorldPos.y -= seatOffset;
        pos.lerp(seatWorldPos, 1 - Math.exp(-36 * dt));
        actor.doll.root.rotation.y = targetYaw;
      } else if (actor.parkSpotKind === 'seesaw') {
        // Lock cleanly onto the seesaw seat plus any airborne bounce launched by Giant B
        actor.parkSeatObject.getWorldPosition(seatWorldPos);
        seatWorldPos.y -= seatOffset;
        pos.copy(seatWorldPos);
        pos.y += actor.seesawBounceY;
        actor.doll.root.rotation.set(0, targetYaw, 0);
      } else {
        actor.parkSeatObject.getWorldPosition(seatWorldPos);
        seatWorldPos.y -= seatOffset;
        pos.lerp(seatWorldPos, 1 - Math.exp(-16 * dt));
        const diff = Math.atan2(
          Math.sin(targetYaw - actor.doll.root.rotation.y),
          Math.cos(targetYaw - actor.doll.root.rotation.y)
        );
        actor.doll.root.rotation.y += diff * (1 - Math.exp(-14 * dt));
      }
    } else if (actor.parkSpotKind === 'slide' && slidePath) {
      // Really climb up the wooden stairs (梯級) and then slide down the pink chute!
      actor.doll.root.rotation.y = slidePath.slideYaw;
      if (actor.slidePhase === 'climbing') {
        actor.slideProgress += dt / 1.75;
        const p = Math.min(1, actor.slideProgress);
        pos.lerpVectors(slidePath.stairsBottom, slidePath.topPlatform, p);
        horizontalSpeed = 2.6;
        if (actor.slideProgress >= 1) {
          actor.slidePhase = 'sliding';
          actor.slideProgress = 0;
          const lines = t().parkNpcLines.slide;
          actor.dialogueCloud.showTemporaryLine(lines[0], 2.8);
        }
      } else if (actor.slidePhase === 'sliding') {
        actor.slideProgress += dt / 1.15;
        const p = Math.min(1, actor.slideProgress);
        const eased = p * p * (1.8 - 0.8 * p);
        pos.lerpVectors(slidePath.chuteTop, slidePath.chuteBottom, eased);
        pos.y -= actor.doll.getSeatedRootOffset();
        horizontalSpeed = 0;
        if (actor.slideProgress >= 1) {
          actor.slidePhase = 'none';
          actor.slideProgress = 0;
          pos.y = Math.max(pos.y, getTerrainHeight(pos.x, pos.z));
          cancelNpcPark(actor);
        }
      }
    } else if (actor.parkSpotKind === 'swing') {
      // Standing outside behind a swing ready to push the rider (driven by main.ts)
    } else {
      // Playful joyful hopping around the swing / seesaw / slide!
      actor.hopCooldown -= dt;
      if (actor.hopCooldown <= 0 && actor.isGrounded) {
        actor.verticalVelocity = 6.8;
        actor.isGrounded = false;
        actor.hopCooldown = 1.1 + Math.random() * 0.9;
      }
    }
    if (actor.parkTimer <= 0) {
      cancelNpcPark(actor);
    }
  } else if (actor.bbqState === 'walking') {
    if (actor.bbqFood === 'fish') {
      actor.doll.setCarriedFishColor(actor.bbqFishColor ?? '#ff9a3c');
    }
    const dx = actor.bbqSpotTarget.x - pos.x;
    const dz = actor.bbqSpotTarget.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.5) {
      actor.doll.setCarriedFishColor(null);
      actor.bbqState = 'roasting';
      actor.bbqRoastElapsed = 0;
      const tr = t();
      if (actor.bbqFood === 'fish') {
        actor.doll.setRoastingFood('fish', actor.bbqFishColor ?? '#ff9a3c');
        actor.doll.setRoastDoneness(0);
        const fishLine =
          tr.bbq.fishRoastLines[Math.floor(Math.random() * tr.bbq.fishRoastLines.length)];
        actor.dialogueCloud.showTemporaryLine(fishLine, Math.min(actor.bbqTimer, 4.8));
      } else {
        const food = NPC_BBQ_FOODS[Math.floor(Math.random() * NPC_BBQ_FOODS.length)];
        actor.bbqFood = food;
        actor.doll.setRoastingFood(food);
        const bbqLine = tr.bbq.npcLines[Math.floor(Math.random() * tr.bbq.npcLines.length)];
        actor.dialogueCloud.showTemporaryLine(bbqLine, Math.min(actor.bbqTimer, 5.0));
      }
    } else {
      const speed = actor.bbqFood === 'fish' ? 3.1 : 2.6;
      horizontalSpeed = speed;
      stepRabbitTowardTarget(
        actor,
        actor.bbqSpotTarget.x,
        actor.bbqSpotTarget.z,
        speed,
        dt,
        7,
        colliders
      );
    }
  } else if (actor.bbqState === 'roasting') {
    // Sit neatly on the wooden stool facing the campfire and happily roast food!
    const sitAlpha = 1 - Math.exp(-10 * dt);
    const targetY = actor.bbqSpotTarget.y - actor.doll.getSeatedRootOffset();
    pos.x = THREE.MathUtils.lerp(pos.x, actor.bbqSpotTarget.x, sitAlpha);
    pos.y = THREE.MathUtils.lerp(pos.y, targetY, sitAlpha);
    pos.z = THREE.MathUtils.lerp(pos.z, actor.bbqSpotTarget.z, sitAlpha);
    if (bbqSpot) {
      const targetYaw = Math.atan2(bbqSpot.x - pos.x, bbqSpot.z - pos.z);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
    }
    actor.bbqRoastElapsed += dt;
    if (actor.bbqFood === 'fish') {
      actor.doll.setRoastDoneness(Math.min(1, actor.bbqRoastElapsed / 3.8));
    }
    actor.bbqTimer -= dt;
    if (actor.bbqTimer <= 0) {
      actor.bbqState = 'eating';
      const eatDur =
        actor.bbqFood === 'fish'
          ? 4.2 + Math.random() * 1.0
          : 3.6 + Math.random() * 1.0;
      actor.bbqEatDuration = eatDur;
      actor.bbqTimer = eatDur;
      if (actor.bbqFood === 'fish') {
        actor.doll.setRoastDoneness(1);
        const eatLines = t().bbq.fishEatLines;
        actor.dialogueCloud.showTemporaryLine(
          eatLines[Math.floor(Math.random() * eatLines.length)],
          4.4
        );
      } else {
        const eatLines = t().bbq.eatLines;
        actor.dialogueCloud.showTemporaryLine(
          eatLines[Math.floor(Math.random() * eatLines.length)],
          3.8
        );
      }
    }
  } else if (actor.bbqState === 'eating') {
    // Stay seated on the BBQ stool happily munching the freshly charcoal-grilled fish!
    const sitAlpha = 1 - Math.exp(-10 * dt);
    const targetY = actor.bbqSpotTarget.y - actor.doll.getSeatedRootOffset();
    pos.x = THREE.MathUtils.lerp(pos.x, actor.bbqSpotTarget.x, sitAlpha);
    pos.y = THREE.MathUtils.lerp(pos.y, targetY, sitAlpha);
    pos.z = THREE.MathUtils.lerp(pos.z, actor.bbqSpotTarget.z, sitAlpha);
    if (bbqSpot) {
      const targetYaw = Math.atan2(bbqSpot.x - pos.x, bbqSpot.z - pos.z);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
    }
    actor.bbqTimer -= dt;
    if (actor.bbqTimer <= 0) {
      pos.y = Math.max(pos.y, getTerrainHeight(pos.x, pos.z));
      actor.verticalVelocity = 3.0;
      actor.isGrounded = false;
      cancelNpcBbq(actor);
    }
  } else if (actor.plazaBenchState === 'walking' && plazaBench) {
    const isSleepy = actor.doll.config.id === 'bluebell';
    const seat = plazaBench.seats[actor.plazaBenchSeatIndex] ?? plazaBench.seats[0];
    const targetPos = isSleepy ? plazaBench.sleepStandPos : seat.standPos;
    const dx = targetPos.x - pos.x;
    const dz = targetPos.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.65) {
      const tr = t();
      const scale = actor.doll.config.scale ?? 1;
      if (isSleepy) {
        actor.plazaBenchState = 'sleeping';
        plazaBench.getSleepPos(scale, pos);
        actor.doll.root.rotation.set(0, plazaBench.sleepYaw, 0);
        const sleepLines = tr.plazaBench.sleepLines;
        actor.dialogueCloud.showTemporaryLine(
          sleepLines[Math.floor(Math.random() * sleepLines.length)],
          Math.min(actor.plazaBenchTimer, 5.2)
        );
      } else {
        actor.plazaBenchState = 'sitting';
        pos.set(seat.seatPos.x, seat.seatPos.y - actor.doll.getSeatedRootOffset(), seat.seatPos.z);
        actor.doll.root.rotation.set(0, seat.yaw, 0);
        const sitLines = tr.plazaBench.sitLines;
        actor.dialogueCloud.showTemporaryLine(
          sitLines[Math.floor(Math.random() * sitLines.length)],
          Math.min(actor.plazaBenchTimer, 4.6)
        );
      }
      actor.plazaBenchInvited = false;
    } else {
      const speed = actor.plazaBenchInvited ? 3.4 : 2.4;
      horizontalSpeed = speed;
      stepRabbitTowardTarget(actor, targetPos.x, targetPos.z, speed, dt, 7, colliders);
    }
  } else if (actor.plazaBenchState === 'sitting' && plazaBench) {
    const seat = plazaBench.seats[actor.plazaBenchSeatIndex] ?? plazaBench.seats[0];
    pos.set(seat.seatPos.x, seat.seatPos.y - actor.doll.getSeatedRootOffset(), seat.seatPos.z);
    actor.doll.root.rotation.set(0, seat.yaw, 0);
    actor.plazaBenchTimer -= dt;
    if (actor.plazaBenchTimer <= 0) {
      cancelNpcPlazaBench(actor, seat.standPos, seat.yaw);
    }
  } else if (actor.plazaBenchState === 'sleeping' && plazaBench) {
    const scale = actor.doll.config.scale ?? 1;
    plazaBench.getSleepPos(scale, pos);
    actor.doll.root.rotation.set(0, plazaBench.sleepYaw, 0);
    actor.plazaBenchTimer -= dt;
    if (actor.plazaBenchTimer <= 0) {
      cancelNpcPlazaBench(actor, plazaBench.sleepStandPos, plazaBench.yaw);
    }
  } else if (actor.pondState === 'walkingFish' || actor.pondState === 'walkingFeed') {
    const dx = actor.pondSpotTarget.x - pos.x;
    const dz = actor.pondSpotTarget.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.55) {
      const tr = t();
      if (actor.pondState === 'walkingFish') {
        actor.pondState = 'fishing';
        actor.doll.setFishingRodVisible(true);
        actor.doll.setCaughtFishColor(null);
        const line = tr.pond.npcFishLines[Math.floor(Math.random() * tr.pond.npcFishLines.length)];
        actor.dialogueCloud.showTemporaryLine(line, 4.5);
      } else {
        actor.pondState = 'feeding';
        actor.pondFeedTossTimer = 0.05;
        const line = tr.pond.npcFeedLines[Math.floor(Math.random() * tr.pond.npcFeedLines.length)];
        actor.dialogueCloud.showTemporaryLine(line, 4.5);
      }
    } else {
      const speed = 2.6;
      horizontalSpeed = speed;
      stepRabbitTowardTarget(
        actor,
        actor.pondSpotTarget.x,
        actor.pondSpotTarget.z,
        speed,
        dt,
        7,
        colliders
      );
    }
  } else if (actor.pondState === 'fishing') {
    pos.x = THREE.MathUtils.lerp(pos.x, actor.pondSpotTarget.x, 1 - Math.exp(-9 * dt));
    pos.z = THREE.MathUtils.lerp(pos.z, actor.pondSpotTarget.z, 1 - Math.exp(-9 * dt));
    const targetYaw = Math.atan2(POND_CENTER.x - pos.x, POND_CENTER.z - pos.z);
    const diff = Math.atan2(
      Math.sin(targetYaw - actor.doll.root.rotation.y),
      Math.cos(targetYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
    actor.pondTimer -= dt;
    // Trigger one exciting bite & catch about two-thirds through the fishing session
    if (!actor.pondDidCatch && actor.pondBiteTimer <= 0 && actor.pondTimer < 4.2 && actor.pondTimer > 2.4) {
      actor.pondBiteTimer = 1.25;
      if (pondCallbacks) {
        const bobberPos = actor.doll.getFishingBobberWorldPosition();
        const fx = bobberPos ? bobberPos.x : pos.x + Math.sin(targetYaw) * 1.9;
        const fz = bobberPos ? bobberPos.z : pos.z + Math.cos(targetYaw) * 1.9;
        pondCallbacks.spawnPondRipple(fx, fz, 0xffffff, 2.2);
      }
    } else if (actor.pondBiteTimer > 0) {
      actor.pondBiteTimer -= dt;
      if (actor.pondBiteTimer <= 0 && !actor.pondDidCatch) {
        actor.pondDidCatch = true;
        const tr = t();
        const fish = tr.pond.catches[Math.floor(Math.random() * tr.pond.catches.length)];
        actor.bbqFishColor = fish.color;
        actor.bbqFishLabel = fish.label;
        actor.doll.setCaughtFishColor(fish.color);
        const catchLine = tr.pond.npcCatchLines[Math.floor(Math.random() * tr.pond.npcCatchLines.length)];
        actor.dialogueCloud.showTemporaryLine(catchLine, 3.6);
        actor.verticalVelocity = 3.6;
        actor.isGrounded = false;
      }
    }
    if (actor.pondTimer <= 0) {
      if (actor.pondDidCatch) {
        const fishColor = actor.bbqFishColor ?? '#ff9a3c';
        const fishLabel = actor.bbqFishLabel;
        cancelNpcPond(actor);
        actor.bbqFishColor = fishColor;
        actor.bbqFishLabel = fishLabel;
        actor.pendingFishBbq = true;
        actor.doll.setCarriedFishColor(fishColor);
      } else {
        cancelNpcPond(actor);
      }
    }
  } else if (actor.pondState === 'feeding') {
    pos.x = THREE.MathUtils.lerp(pos.x, actor.pondSpotTarget.x, 1 - Math.exp(-9 * dt));
    pos.z = THREE.MathUtils.lerp(pos.z, actor.pondSpotTarget.z, 1 - Math.exp(-9 * dt));
    const targetYaw = Math.atan2(POND_CENTER.x - pos.x, POND_CENTER.z - pos.z);
    const diff = Math.atan2(
      Math.sin(targetYaw - actor.doll.root.rotation.y),
      Math.cos(targetYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
    actor.pondFeedTossTimer -= dt;
    if (actor.pondFeedTossTimer <= 0) {
      actor.pondFeedTossTimer = 1.35 + Math.random() * 0.45;
      pondCallbacks?.tossDuckFood(
        pos,
        undefined,
        {
          onPondBirdSnatch: () => {
            if (actor.pondState === 'feeding') {
              const lines = t().pond.npcBirdSnatchLines;
              const line = lines[Math.floor(Math.random() * lines.length)];
              actor.dialogueCloud.showTemporaryLine(line, 2.6);
            }
          },
          onHandBirdSnatch: () => {
            actor.verticalVelocity = Math.max(actor.verticalVelocity, 2.4);
            actor.isGrounded = false;
            actor.doll.snapExpression('surprised', 2.4);
            actor.pondFeedTossTimer = Math.max(actor.pondFeedTossTimer, 2.4);
          },
          onHeadBirdPeck: () => {
            actor.birdPeckedTimer = Math.max(actor.birdPeckedTimer, 2.2);
            actor.verticalVelocity = Math.max(actor.verticalVelocity, 2.8);
            actor.isGrounded = false;
            const lines = t().pond.npcHandAmbushLines;
            const line = lines[Math.floor(Math.random() * lines.length)];
            actor.dialogueCloud.showTemporaryLine(line, 3.0);
          },
          getHeadWorldPos: (out) => actor.doll.getHeadWorldPosition(out),
          getHandWorldPos: (out) => actor.doll.getRightHandWorldPosition(out),
        },
        () => actor.doll.root.rotation.y
      );
    }
    actor.pondTimer -= dt;
    if (actor.pondTimer <= 0) {
      cancelNpcPond(actor);
    }
  } else if (actor.mulledWineState === 'walking') {
    const dx = actor.mulledWineSpotTarget.x - pos.x;
    const dz = actor.mulledWineSpotTarget.z - pos.z;
    const dist = Math.hypot(dx, dz);
    const arriveDist = actor.mulledWineInvited ? 0.85 : 0.55;
    if (dist < arriveDist) {
      actor.mulledWineState = 'waiting';
      actor.mulledWineTimer = 1.55;
      actor.mulledWineInvited = false;
      const lines = t().mulledWine.npcOrderLines;
      actor.dialogueCloud.showTemporaryLine(
        lines[Math.floor(Math.random() * lines.length)],
        3.2
      );
    } else {
      const speed = actor.mulledWineInvited ? 7.4 : 2.7;
      const turnRate = actor.mulledWineInvited ? 12 : 7;
      horizontalSpeed = speed;
      stepRabbitTowardTarget(
        actor,
        actor.mulledWineSpotTarget.x,
        actor.mulledWineSpotTarget.z,
        speed,
        dt,
        turnRate,
        colliders
      );
    }
  } else if (actor.mulledWineState === 'waiting') {
    pos.x = THREE.MathUtils.lerp(pos.x, actor.mulledWineSpotTarget.x, 1 - Math.exp(-9 * dt));
    pos.z = THREE.MathUtils.lerp(pos.z, actor.mulledWineSpotTarget.z, 1 - Math.exp(-9 * dt));
    const targetYaw = Math.atan2(CHRISTMAS_STALL.x - pos.x, CHRISTMAS_STALL.z - pos.z);
    const diff = Math.atan2(
      Math.sin(targetYaw - actor.doll.root.rotation.y),
      Math.cos(targetYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-9 * dt));
    actor.mulledWineTimer -= dt;
    if (actor.mulledWineTimer <= 0) {
      actor.mulledWineState = 'drinking';
      actor.mulledWineTimer = 11.5 + Math.random() * 6.5;
      actor.doll.setMulledWineVisible(true);
      const lines = t().mulledWine.npcDrinkLines;
      actor.dialogueCloud.showTemporaryLine(
        lines[Math.floor(Math.random() * lines.length)],
        4.6
      );
    }
  } else if (actor.mulledWineState === 'drinking') {
    pos.x = THREE.MathUtils.lerp(pos.x, actor.mulledWineSpotTarget.x, 1 - Math.exp(-8 * dt));
    pos.z = THREE.MathUtils.lerp(pos.z, actor.mulledWineSpotTarget.z, 1 - Math.exp(-8 * dt));
    const targetYaw = Math.atan2(CHRISTMAS_STALL.x - pos.x, CHRISTMAS_STALL.z - pos.z);
    const diff = Math.atan2(
      Math.sin(targetYaw - actor.doll.root.rotation.y),
      Math.cos(targetYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-7 * dt));
    actor.mulledWineTimer -= dt;
    if (actor.mulledWineTimer <= 0) {
      cancelNpcMulledWine(actor);
    }
  } else if (
    actor.treatShopState === 'walkingToBoba' ||
    actor.treatShopState === 'walkingToIceCream'
  ) {
    const dx = actor.treatShopTarget.x - pos.x;
    const dz = actor.treatShopTarget.z - pos.z;
    const dist = Math.hypot(dx, dz);
    actor.treatShopTimer -= dt;
    if (dist < 0.72) {
      const isIceCream = actor.treatShopState === 'walkingToIceCream';
      actor.treatShopState = isIceCream ? 'buyingIceCream' : 'buyingBoba';
      actor.treatShopTimer = 1.65;
      const isZh = getLocale() === 'zh-TW';
      actor.dialogueCloud.showTemporaryLine(
        isIceCream
          ? isZh
            ? '唔該要一杯雙色軟雪糕！買完拎住散步食～ 🍦✨'
            : 'One soft-serve cone please! I’ll stroll around while eating it~ 🍦✨'
          : isZh
            ? '老闆！一杯半糖少冰黑糖珍珠奶茶，拎走一路行一路飲～ 🧋✨'
            : 'One brown-sugar boba to go, half-sugar less-ice~ 🧋✨',
        3.2
      );
    } else if (actor.treatShopTimer <= 0 || actor.navStuckTimer > 5.5) {
      actor.navStuckTimer = 0;
      cancelNpcTreatShop(actor);
    } else {
      const speed = 4.6;
      horizontalSpeed = stepRabbitTowardTarget(
        actor,
        actor.treatShopTarget.x,
        actor.treatShopTarget.z,
        speed,
        dt,
        9,
        colliders
      );
    }
  } else if (
    actor.treatShopState === 'buyingBoba' ||
    actor.treatShopState === 'buyingIceCream'
  ) {
    pos.x = THREE.MathUtils.lerp(pos.x, actor.treatShopTarget.x, 1 - Math.exp(-8 * dt));
    pos.z = THREE.MathUtils.lerp(pos.z, actor.treatShopTarget.z, 1 - Math.exp(-8 * dt));
    const diff = Math.atan2(
      Math.sin(actor.treatShopYaw - actor.doll.root.rotation.y),
      Math.cos(actor.treatShopYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-9 * dt));
    actor.treatShopTimer -= dt;
    if (actor.treatShopTimer <= 0) {
      const isIceCream = actor.treatShopState === 'buyingIceCream';
      const kind: WalkTreatKind = isIceCream ? 'iceCream' : 'boba';
      actor.treatShopState = 'none';
      actor.treatShopCooldown = 18 + Math.random() * 14;
      actor.treatShopJustBought = kind;
      startRabbitWalkTreat(actor, kind, 48 + Math.random() * 18);
      if (actor.isGrounded) {
        actor.verticalVelocity = 3.1;
        actor.isGrounded = false;
      }
      const isZh = getLocale() === 'zh-TW';
      const walkLines = isIceCream
        ? isZh
          ? [
              '買到軟雪糕啦！拎住一路行一路食超治癒～ 🍦🚶✨',
              '好香滑呀！行去廣場一邊散步一邊嘆軟雪糕～ 🍦💛',
            ]
          : [
              'Got my soft-serve cone! Strolling and licking along the meadow~ 🍦🚶✨',
              'So creamy! Gonna walk around the village enjoying this cone~ 🍦💛',
            ]
        : isZh
          ? [
              '拎住黑糖珍珠奶茶一路行一路飲最爽啦～ 🧋🚶✨',
              '半糖少冰超好飲！一邊散步一邊吸煙韌珍珠～ 🧋💛',
            ]
          : [
              'Sipping brown-sugar boba on a sunny village stroll~ 🧋🚶✨',
              'Chewy pearls on the go—best way to walk around! 🧋💛',
            ];
      actor.dialogueCloud.showTemporaryLine(
        walkLines[Math.floor(Math.random() * walkLines.length)],
        4.2
      );
      // Immediately stroll back toward the lively central village plaza so players clearly see them!
      actor.wanderTarget.set(
        (Math.random() - 0.5) * 28,
        0,
        (Math.random() - 0.5) * 26
      );
      resolveCircleCollisions(actor.wanderTarget, 0.75, colliders);
      resolveBalloonPadExclusion(actor.wanderTarget, 0.75);
      actor.pauseTimer = 0;
    }
  } else if (actor.clothingStallState === 'walkingToSell') {
    const dx = actor.clothingStallSpotTarget.x - pos.x;
    const dz = actor.clothingStallSpotTarget.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.55) {
      actor.clothingStallState = 'selling';
      actor.clothingStallLineTimer = 8.5 + Math.random() * 4.5;
      const cs = t().clothingStall;
      const openLines =
        actor.doll.config.id === 'chloe'
          ? cs.chloeOpenLines
          : actor.doll.config.id === 'maple'
            ? cs.mapleOpenLines
            : cs.velvetOpenLines;
      actor.dialogueCloud.showTemporaryLine(
        openLines[Math.floor(Math.random() * openLines.length)],
        4.4
      );
    } else {
      const speed = 2.85;
      horizontalSpeed = speed;
      stepRabbitTowardTarget(
        actor,
        actor.clothingStallSpotTarget.x,
        actor.clothingStallSpotTarget.z,
        speed,
        dt,
        8,
        colliders
      );
    }
  } else if (actor.clothingStallState === 'selling') {
    pos.x = THREE.MathUtils.lerp(pos.x, actor.clothingStallSpotTarget.x, 1 - Math.exp(-8 * dt));
    pos.z = THREE.MathUtils.lerp(pos.z, actor.clothingStallSpotTarget.z, 1 - Math.exp(-8 * dt));
    const targetYaw = CLOTHING_STALL.rotY;
    const diff = Math.atan2(
      Math.sin(targetYaw - actor.doll.root.rotation.y),
      Math.cos(targetYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
    actor.clothingStallLineTimer -= dt;
    if (actor.clothingStallLineTimer <= 0) {
      actor.clothingStallLineTimer = 9.0 + Math.random() * 5.0;
      const cs = t().clothingStall;
      const sellLines =
        actor.doll.config.id === 'chloe'
          ? cs.chloeSellLines
          : actor.doll.config.id === 'maple'
            ? cs.mapleSellLines
            : cs.velvetSellLines;
      actor.dialogueCloud.showTemporaryLine(
        sellLines[Math.floor(Math.random() * sellLines.length)],
        4.5
      );
    }
    if (!actor.clothingStallServingPlayer && !actor.clothingStallServingLeung) {
      actor.clothingStallTimer -= dt;
      if (actor.clothingStallTimer <= 0) {
        cancelNpcClothingStall(actor);
      }
    }
  } else if (actor.clothingStallState === 'walkingToBrowse') {
    const dx = actor.clothingStallSpotTarget.x - pos.x;
    const dz = actor.clothingStallSpotTarget.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.6) {
      actor.clothingStallState = 'browsing';
      actor.clothingStallTimer = 13.0 + Math.random() * 6.0;
      actor.clothingTryOnOutfitId = null;
      actor.clothingTryOnCount = 0;
      actor.clothingTryOnSwapTimer = 1.6 + Math.random() * 1.0;
      actor.clothingAdvisorLineTimer = 1.5 + Math.random() * 2.2;
      if (actor.clothingStallRole !== 'advisor') {
        const browseLines = t().clothingStall.customerBrowseLines;
        actor.dialogueCloud.showTemporaryLine(
          browseLines[Math.floor(Math.random() * browseLines.length)],
          3.6
        );
      }
    } else {
      const speed = 2.6;
      horizontalSpeed = speed;
      stepRabbitTowardTarget(
        actor,
        actor.clothingStallSpotTarget.x,
        actor.clothingStallSpotTarget.z,
        speed,
        dt,
        7,
        colliders
      );
    }
  } else if (actor.clothingStallState === 'browsing') {
    pos.x = THREE.MathUtils.lerp(pos.x, actor.clothingStallSpotTarget.x, 1 - Math.exp(-8 * dt));
    pos.z = THREE.MathUtils.lerp(pos.z, actor.clothingStallSpotTarget.z, 1 - Math.exp(-8 * dt));

    const buddy =
      actor.clothingStallRole === 'advisor' &&
      actor.clothingTryOnBuddy &&
      actor.clothingTryOnBuddy.clothingStallState === 'browsing'
        ? actor.clothingTryOnBuddy
        : null;

    let baseYaw = Math.atan2(CLOTHING_STALL.x - pos.x, CLOTHING_STALL.z - pos.z);
    if (buddy && buddy.clothingTryOnOutfitId) {
      // Turn toward the friend who is trying on clothes to inspect & give advice!
      baseYaw = Math.atan2(
        buddy.doll.root.position.x - pos.x,
        buddy.doll.root.position.z - pos.z
      );
    }
    // Gently turn/admire in the mirror while trying on an outfit!
    const admireSway = actor.clothingTryOnOutfitId
      ? Math.sin(elapsed * 2.2 + (actor.doll.config.seed ?? 1)) * 0.55
      : 0;
    const targetYaw = baseYaw + admireSway;
    const diff = Math.atan2(
      Math.sin(targetYaw - actor.doll.root.rotation.y),
      Math.cos(targetYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-7 * dt));

    if (!actor.clothingStallServingPlayer) {
      if (actor.clothingStallRole === 'advisor') {
        if (buddy && buddy.clothingTryOnOutfitId) {
          if (actor.clothingLastAdvisedOutfitId !== buddy.clothingTryOnOutfitId) {
            actor.clothingAdvisorLineTimer -= dt;
            if (actor.clothingAdvisorLineTimer <= 0) {
              const locale = getLocale();
              const tr = t();
              const targetName = tr.rabbitNames[buddy.doll.config.id] ?? buddy.doll.config.name;
              const outfitName = getItemName(buddy.clothingTryOnOutfitId, locale);
              const lines = tr.clothingStall.advisorOpinionLines;
              const line = lines[Math.floor(Math.random() * lines.length)]
                .replace('{target}', targetName)
                .replace('{name}', outfitName);
              actor.dialogueCloud.showTemporaryLine(line, 4.2);
              actor.clothingLastAdvisedOutfitId = buddy.clothingTryOnOutfitId;
              actor.clothingAdvisorLineTimer = 3.5 + Math.random() * 2.5;
            }
          }
        } else if (actor.clothingTryOnBuddy && actor.clothingTryOnBuddy.clothingStallState === 'none') {
          // The friend finished shopping; cheer if they bought a bag and wrap up shortly!
          if (actor.clothingTryOnBuddy.clothingShoppingBagTimer > 0 && actor.clothingStallTimer > 2.4) {
            const encLines = t().clothingStall.advisorEncourageBuyLines;
            actor.dialogueCloud.showTemporaryLine(
              encLines[Math.floor(Math.random() * encLines.length)],
              3.8
            );
            actor.clothingStallTimer = 2.2;
          }
          actor.clothingTryOnBuddy = null;
        }
      } else {
        // Try-on bunny tries 1–2 boutique / world outfits while standing in front of the stall!
        if (actor.clothingTryOnCount < 2 && BOUTIQUE_OUTFIT_IDS.length > 0) {
          actor.clothingTryOnSwapTimer -= dt;
          if (actor.clothingTryOnSwapTimer <= 0) {
            let picked = BOUTIQUE_OUTFIT_IDS[Math.floor(Math.random() * BOUTIQUE_OUTFIT_IDS.length)];
            if (picked === actor.clothingTryOnOutfitId && BOUTIQUE_OUTFIT_IDS.length > 1) {
              picked =
                BOUTIQUE_OUTFIT_IDS[
                  (BOUTIQUE_OUTFIT_IDS.indexOf(picked) + 1) % BOUTIQUE_OUTFIT_IDS.length
                ];
            }
            actor.clothingTryOnOutfitId = picked;
            actor.doll.setTryOnOutfit(picked);
            actor.clothingTryOnCount++;
            actor.clothingTryOnSwapTimer = 5.5 + Math.random() * 2.2;
            const tryLines = t().clothingStall.customerTryOnLines;
            const line = tryLines[Math.floor(Math.random() * tryLines.length)].replace(
              '{name}',
              getItemName(picked, getLocale())
            );
            actor.dialogueCloud.showTemporaryLine(line, 4.2);
          }
        }
      }

      actor.clothingStallTimer -= dt;
      if (actor.clothingStallTimer <= 0) {
        const triedId = actor.clothingTryOnOutfitId;
        // Always revert back to their original outfit before walking away!
        if (triedId) {
          actor.clothingTryOnOutfitId = null;
          actor.doll.setTryOnOutfit(null);
          const outfitName = getItemName(triedId, getLocale());
          const cs = t().clothingStall;
          if (Math.random() < 0.65) {
            const buyLines = cs.customerBuyCarryBagLines;
            actor.dialogueCloud.showTemporaryLine(
              buyLines[Math.floor(Math.random() * buyLines.length)].replace('{name}', outfitName),
              4.6
            );
            actor.doll.setShoppingBagVisible(true);
            actor.clothingShoppingBagTimer = 15.0 + Math.random() * 8.0;
          } else {
            const noBuyLines = cs.customerFinishNoBuyLines;
            actor.dialogueCloud.showTemporaryLine(
              noBuyLines[Math.floor(Math.random() * noBuyLines.length)].replace('{name}', outfitName),
              4.0
            );
          }
        }
        cancelNpcClothingStall(actor);
      }
    }
  } else if (actor.iceCreamPrankTarget !== null) {
    const target = actor.iceCreamPrankTarget;
    actor.iceCreamPrankTimer -= dt;
    const targetInvalid =
      actor.walkTreatKind !== 'iceCream' ||
      actor.iceCreamPrankTimer <= 0 ||
      target.indoorRoom !== null ||
      target.homeRoutine !== 'out' ||
      target.isNpcDriving ||
      target.isNpcBiking ||
      target.isOnBus ||
      target.isOnOutdoorRide ||
      target.knockedDownTimer > 0 ||
      target.iceCreamFaceTimer > 0;
    if (targetInvalid) {
      actor.iceCreamPrankTarget = null;
      actor.iceCreamPrankTimer = 0;
    } else {
      const dx = target.doll.root.position.x - pos.x;
      const dz = target.doll.root.position.z - pos.z;
      const dist = Math.hypot(dx, dz);
      const avgScale = ((actor.doll.config.scale ?? 1) + (target.doll.config.scale ?? 1)) * 0.5;
      if (dist <= 1.25 * avgScale) {
        triggerIceCreamFaceSplat(actor, target);
      } else {
        const dashSpeed = 4.5;
        horizontalSpeed = dashSpeed;
        stepRabbitTowardTarget(
          actor,
          target.doll.root.position.x,
          target.doll.root.position.z,
          dashSpeed,
          dt,
          9,
          colliders
        );
      }
    }
  } else if (actor.interactionMode !== 'none' && actor.partner) {
    // Face partner and keep cozy hug distance or playful spar distance
    const partnerPos = actor.partner.doll.root.position;
    const dx = partnerPos.x - pos.x;
    const dz = partnerPos.z - pos.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 1e-4) {
      const targetYaw = Math.atan2(dx, dz);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));

      const avgScale = ((actor.doll.config.scale ?? 1) + (actor.partner.doll.config.scale ?? 1)) * 0.5;
      const desiredDist = (actor.interactionMode === 'hug' ? 0.72 : 1.08) * avgScale;
      const gap = dist - desiredDist;
      if (Math.abs(gap) > 0.06) {
        const stepSpeed = THREE.MathUtils.clamp(gap * 2.2, -2.0, 2.4);
        pos.x += (dx / dist) * stepSpeed * dt;
        pos.z += (dz / dist) * stepSpeed * dt;
        horizontalSpeed = Math.abs(stepSpeed);
      }
    }

    // Playful bouncy hops while play-fighting!
    if (actor.interactionMode === 'fight') {
      actor.hopCooldown -= dt;
      if (actor.hopCooldown <= 0 && actor.isGrounded) {
        actor.verticalVelocity = 5.4 + Math.random() * 1.8;
        actor.isGrounded = false;
        actor.hopCooldown = 0.55 + Math.random() * 0.45;
      }
    }
  } else if (actor.chapelDutyActive && actor.chapelSpot) {
    // 婚B & 結B spend ~50% of their time stationed at the Wedding Chapel, calling everyone over for photos!
    const dx = actor.chapelSpot.x - pos.x;
    const dz = actor.chapelSpot.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.65) {
      const speed = 3.0;
      horizontalSpeed = speed;
      stepRabbitTowardTarget(
        actor,
        actor.chapelSpot.x,
        actor.chapelSpot.z,
        speed,
        dt,
        7,
        colliders
      );
    } else {
      pos.x = THREE.MathUtils.lerp(pos.x, actor.chapelSpot.x, 1 - Math.exp(-6 * dt));
      pos.z = THREE.MathUtils.lerp(pos.z, actor.chapelSpot.z, 1 - Math.exp(-6 * dt));
      let targetYaw = -Math.PI / 2;
      if (playerPos && pos.distanceTo(playerPos) < 12) {
        targetYaw = Math.atan2(playerPos.x - pos.x, playerPos.z - pos.z);
      }
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-6 * dt));

      actor.chapelPhotoCallTimer -= dt;
      if (actor.chapelPhotoCallTimer <= 0) {
        actor.chapelPhotoCallTimer = 4.8 + Math.random() * 3.4;
        const lines = t().chapelPhotoLines;
        actor.dialogueCloud.showTemporaryLine(
          lines[Math.floor(Math.random() * lines.length)],
          4.2
        );
        if (actor.isGrounded) {
          actor.verticalVelocity = 4.6;
          actor.isGrounded = false;
        }
      }
    }
  } else if (actor.snackEatTimer > 0) {
    // Pause strolling for a few seconds so you can clearly watch the bunny happily munching!
    if (playerPos && pos.distanceTo(playerPos) < 9) {
      const targetYaw = Math.atan2(playerPos.x - pos.x, playerPos.z - pos.z);
      const diff = Math.atan2(
        Math.sin(targetYaw - actor.doll.root.rotation.y),
        Math.cos(targetYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += diff * (1 - Math.exp(-6 * dt));
    }
    actor.snackEatTimer = Math.max(0, actor.snackEatTimer - dt);
    if (actor.snackEatTimer === 0) {
      cancelRabbitSnackEat(actor);
      if (actor.isGrounded) {
        actor.verticalVelocity = 3.0;
        actor.isGrounded = false;
      }
    }
  } else if (actor.pauseTimer > 0) {
    actor.pauseTimer -= dt;
    if (actor.pauseTimer <= 0) {
      const angle = Math.random() * Math.PI * 2;
      if (actor.walkTreatKind !== null) {
        // Keep treat-holding bunnies strolling visibly around the sunny central village plaza!
        actor.wanderTarget.set(
          (Math.random() - 0.5) * 32,
          0,
          (Math.random() - 0.5) * 30
        );
      } else if (actor.doll.config.id === 'gege') {
        // 哥哥兔 loves strolling around the North Playground Park when outdoors!
        const dist = 3.0 + Math.random() * 7.5;
        actor.wanderTarget.set(
          THREE.MathUtils.clamp(actor.homePos.x + Math.cos(angle) * dist, -11.5, 11.5),
          0,
          THREE.MathUtils.clamp(actor.homePos.z + Math.sin(angle) * dist, -47.5, -32.5)
        );
      } else if (actor.doll.config.id === 'aiba') {
        // 相葉雅兔 has no tasks right now — he leisurely strolls all around the village showing off!
        const dist = 6.0 + Math.random() * 14.0;
        actor.wanderTarget.set(
          THREE.MathUtils.clamp(pos.x + Math.cos(angle) * dist, -26, 26),
          0,
          THREE.MathUtils.clamp(pos.z + Math.sin(angle) * dist, -36, 22)
        );
      } else {
        const dist = 2.5 + Math.random() * 5.5;
        actor.wanderTarget.set(
          THREE.MathUtils.clamp(actor.homePos.x + Math.cos(angle) * dist, -34, 34),
          0,
          THREE.MathUtils.clamp(actor.homePos.z + Math.sin(angle) * dist, -52, 30)
        );
      }
      // Never pick a wander destination inside the Christmas stall or any building!
      resolveCircleCollisions(actor.wanderTarget, 0.75, colliders);
      resolveBalloonPadExclusion(actor.wanderTarget, 0.75);
    }
  } else {
    const dx = actor.wanderTarget.x - pos.x;
    const dz = actor.wanderTarget.z - pos.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.45) {
      actor.pauseTimer = actor.walkTreatKind !== null ? 0.8 + Math.random() * 1.0 : 2.2 + Math.random() * 3.2;
    } else {
      const speed = 2.1;
      horizontalSpeed = stepRabbitTowardTarget(
        actor,
        actor.wanderTarget.x,
        actor.wanderTarget.z,
        speed,
        dt,
        6,
        colliders
      );
      if (actor.navStuckTimer > 2.0) {
        actor.navStuckTimer = 0;
        actor.pauseTimer = 0.35;
      }

      // Occasional cheerful hop while strolling
      actor.hopCooldown -= dt;
      if (actor.hopCooldown <= 0 && actor.isGrounded) {
        actor.verticalVelocity = 6.2;
        actor.isGrounded = false;
        actor.hopCooldown = 4.5 + Math.random() * 5.5;
      }
    }
  }

  const onPlazaBench =
    actor.plazaBenchState === 'sitting' || actor.plazaBenchState === 'sleeping';
  const onBbqStool = actor.bbqState === 'roasting' || actor.bbqState === 'eating';

  // Keep outside obstacles (and outside hot air balloon launch pad circles!)
  if (!onPlazaBench && !onBbqStool) {
    resolveCircleCollisions(pos, 0.45, colliders);
    if (actor.flyTimer <= 0) {
      resolveBalloonPadExclusion(pos, 0.45);
    }
  }

  // Vertical hop, occasional NPC helicopter-ear flight, & terrain grounding
  const onSeatRide = actor.parkState === 'playing' && actor.parkSeatObject !== null;
  const onSlide = actor.parkState === 'playing' && actor.parkSpotKind === 'slide' && actor.slidePhase !== 'none';
  const climbingRing =
    actor.inRingMatch && (actor.ringState === 'climbingIn' || actor.ringState === 'climbingOut');
  const groundY =
    actor.inRingMatch && actor.ringState === 'fighting'
      ? actor.ringCornerPos.y
      : onBbqStool
        ? actor.bbqSpotTarget.y - actor.doll.getSeatedRootOffset()
        : actor.pondState === 'fishing' || actor.pondState === 'feeding'
          ? actor.pondSpotTarget.y
          : actor.parkState === 'playing' && actor.parkSpotKind === 'trampoline'
            ? actor.parkSpotTarget.y
            : Math.max(
                getTerrainHeight(pos.x, pos.z),
                getLondonEyeFloorHeight(pos.x, pos.z),
                getBalloonFieldFloorHeight(pos.x, pos.z)
              );
  let justLanded = false;

  // Occasionally spin ears like a helicopter and hover-glide for a few seconds!
  const canFly =
    actor.bbqState === 'none' &&
    actor.plazaBenchState === 'none' &&
    actor.parkState === 'none' &&
    actor.pondState === 'none' &&
    actor.mulledWineState === 'none' &&
    actor.clothingStallState === 'none' &&
    actor.treatShopState === 'none' &&
    actor.walkTreatKind === null &&
    actor.interactionMode === 'none' &&
    !actor.chapelDutyActive &&
    !actor.inRingMatch &&
    actor.vehicleTransition === null &&
    actor.kungfuPose === 'none' &&
    actor.laiseeTimer <= 0 &&
    actor.knockedDownTimer <= 0 &&
    actor.pushTimer <= 0 &&
    actor.knockVelocity.lengthSq() < 0.04 &&
    !actor.isNpcDriving &&
    !actor.isNpcBiking;

  if (!canFly) {
    actor.flyTimer = 0;
  } else if (actor.flyTimer > 0) {
    actor.flyTimer -= dt;
    if (actor.flyTimer <= 0) {
      actor.flyTimer = 0;
      actor.flyCooldown = 15 + Math.random() * 14;
    }
  } else {
    actor.flyCooldown -= dt;
    if (actor.flyCooldown <= 0) {
      actor.flyTimer = 3.6 + Math.random() * 2.4;
      actor.flyAltitude = 3.2 + Math.random() * 3.2;
      actor.isGrounded = false;
      const lines = t().flyNpcLines;
      actor.dialogueCloud.showTemporaryLine(
        lines[Math.floor(Math.random() * lines.length)],
        Math.min(actor.flyTimer + 0.6, 4.5)
      );
    }
  }

  const isFlying = actor.flyTimer > 0;
  const isSeesawAirborne =
    onSeatRide && actor.parkSpotKind === 'seesaw' && actor.seesawBounceY > 0.08;
  if (onSlide || onSeatRide || onPlazaBench || onBbqStool || climbingRing) {
    actor.verticalVelocity = isSeesawAirborne ? actor.seesawBounceVy : 0;
    actor.isGrounded = !climbingRing && !isSeesawAirborne;
  } else if (isFlying) {
    const desiredY = groundY + actor.flyAltitude + Math.sin(elapsed * 3.2) * 0.35;
    actor.verticalVelocity = (desiredY - pos.y) * 2.8;
    pos.y += actor.verticalVelocity * dt;
    actor.isGrounded = false;
  } else if (!actor.isGrounded || pos.y > groundY + 0.005) {
    actor.verticalVelocity -= GRAVITY * dt;
    pos.y += actor.verticalVelocity * dt;
    if (pos.y <= groundY) {
      pos.y = groundY;
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
      if (actor.knockedDownTimer <= 0) {
        actor.knockVelocity.set(0, 0, 0);
      }
      justLanded = true;
    }
  } else {
    pos.y = groundY;
  }

  if (actor.birdPeckedTimer > 0) {
    actor.birdPeckedTimer = Math.max(0, actor.birdPeckedTimer - dt);
  }
  if (
    actor.snackEatTimer > 0 &&
    (actor.bbqState !== 'none' ||
      actor.pondState !== 'none' ||
      actor.parkState !== 'none' ||
      actor.mulledWineState !== 'none' ||
      actor.plazaBenchState !== 'none' ||
      actor.inRingMatch ||
      actor.knockedDownTimer > 0 ||
      isFlying)
  ) {
    cancelRabbitSnackEat(actor);
  }

  if (actor.iceCreamPrankCooldown > 0) {
    actor.iceCreamPrankCooldown = Math.max(0, actor.iceCreamPrankCooldown - dt);
  }
  if (actor.iceCreamFaceTimer > 0) {
    actor.iceCreamFaceTimer = Math.max(0, actor.iceCreamFaceTimer - dt);
    if (actor.iceCreamFaceTimer <= 0) {
      actor.doll.setIceCreamFaceSplat(null);
    } else if (actor.iceCreamFaceTimer < 1.5) {
      actor.doll.setIceCreamFaceSplat(
        actor.iceCreamFaceFlavorIdx,
        actor.iceCreamFaceTimer / 1.5
      );
    }
  }

  if (actor.walkTreatTimer > 0 && actor.walkTreatKind !== null) {
    if (
      actor.bbqState !== 'none' ||
      actor.pondState !== 'none' ||
      actor.parkState !== 'none' ||
      actor.mulledWineState !== 'none' ||
      actor.inRingMatch ||
      actor.knockedDownTimer > 0 ||
      isFlying
    ) {
      cancelRabbitWalkTreat(actor);
    } else {
      actor.walkTreatTimer = Math.max(0, actor.walkTreatTimer - dt);
      if (actor.walkTreatTimer === 0) {
        cancelRabbitWalkTreat(actor);
        if (actor.isGrounded) {
          actor.verticalVelocity = 2.8;
          actor.isGrounded = false;
        }
      }
    }
  }

  const isBbqEating = actor.bbqState === 'eating';
  const isSnackEating = actor.snackEatTimer > 0 && !actor.snackEatIsDrink;
  const isSnackDrinking = actor.snackEatTimer > 0 && actor.snackEatIsDrink;
  const npcEatProgress = isBbqEating
    ? actor.bbqEatDuration > 0
      ? 1 - actor.bbqTimer / actor.bbqEatDuration
      : 0
    : isSnackEating && actor.snackEatDuration > 0
      ? 1 - actor.snackEatTimer / actor.snackEatDuration
      : 0;
  const npcWalkTreatProgress =
    actor.walkTreatKind !== null && actor.walkTreatDuration > 0
      ? 1 - actor.walkTreatTimer / actor.walkTreatDuration
      : 0;

  actor.doll.updateAnimation({
    dt,
    elapsed,
    speed: horizontalSpeed,
    maxSpeed: 3.5,
    verticalVelocity: actor.verticalVelocity,
    isGrounded: actor.isGrounded,
    justLanded,
    interaction: actor.interactionMode,
    expression:
      actor.iceCreamFaceTimer > 7.4
        ? 'surprised'
        : actor.iceCreamFaceTimer > 0
          ? 'angry'
          : actor.iceCreamPrankTarget !== null
            ? 'angry'
            : (actor.parkState === 'walking' && actor.parkInvited) ||
                (actor.mulledWineState === 'walking' && actor.mulledWineInvited) ||
                (actor.plazaBenchState === 'walking' && actor.plazaBenchInvited) ||
                actor.mulledWineState === 'waiting' ||
                actor.treatShopState === 'buyingBoba' ||
                actor.treatShopState === 'buyingIceCream' ||
                (actor.clothingStallState === 'selling' && actor.doll.config.id !== 'velvet') ||
                actor.clothingStallState === 'browsing' ||
                isBbqEating ||
                isSnackEating ||
                isSnackDrinking ||
                actor.walkTreatKind !== null ||
                (actor.bbqState === 'walking' && actor.bbqFood === 'fish')
              ? 'happy'
              : undefined,
    roasting: actor.bbqState === 'roasting' || isBbqEating,
    eating: isBbqEating || isSnackEating,
    eatProgress: npcEatProgress,
    sleeping: actor.plazaBenchState === 'sleeping',
    fishing: actor.pondState === 'fishing',
    fishingBite: actor.pondState === 'fishing' && actor.pondBiteTimer > 0,
    fishingReeling: actor.pondState === 'fishing' && actor.pondDidCatch,
    feedingDuck: actor.pondState === 'feeding',
    birdPecked: actor.birdPeckedTimer > 0,
    drinkingMulledWine: actor.mulledWineState === 'drinking' || isSnackDrinking,
    walkTreat: actor.walkTreatKind,
    walkTreatProgress: npcWalkTreatProgress,
    iceCreamSplatted: actor.iceCreamFaceTimer > 0,
    helicopter: isFlying,
    kungfu: actor.kungfuPose,
    laisee: actor.laiseeTimer > 0,
    pushing: actor.pushTimer > 0,
    knockedDown: actor.knockedDownTimer > 0,
    sliding: actor.slidePhase === 'sliding',
    sitting: (onSeatRide && !isSeesawAirborne) || actor.plazaBenchState === 'sitting',
    thorStrike,
    dizzy: actor.dizzy,
  });
}
