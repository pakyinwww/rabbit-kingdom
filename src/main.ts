import './style.css';
import * as THREE from 'three';
import { lerpYaw } from './utils/angles';
import {
  buildCottageVillage,
  CHRISTMAS_STALL,
  CLOTHING_STALL,
  getChristmasStallDrinkSpots,
  getClothingStallBrowseSpots,
  getClothingStallSellerSpot,
  resolveCircleCollisions,
  type CottageDoorSpot,
} from './world/CottageVillage';
import { buildCottageInterior } from './world/CottageInterior';
import { buildChapelInterior } from './world/ChapelInterior';
import { buildBoxingGymInterior } from './world/BoxingGymInterior';
import { buildChiefOfficeInterior } from './world/ChiefOfficeInterior';
import { buildMathAcademyInterior } from './world/MathAcademyInterior';
import { MathAcademyQuizModal } from './ui/MathAcademyQuizModal';
import {
  buildApartment256LobbyInterior,
  HAOHAO_SUMMER_OUTFIT,
  HAOHAO_WINTER_OUTFIT,
} from './world/Apartment256LobbyInterior';
import {
  buildApartment256Floor11Interior,
  buildApartment256Floor10Interior,
  buildApartment256Floor9Interior,
  buildApartment256Floor8Interior,
  buildApartment256Floor7Interior,
  buildApartment256Floor6Interior,
  buildApartment256Floor5Interior,
  buildApartment256Floor4Interior,
  buildApartment256Floor3Interior,
  type Apartment256FloorId,
  type Apartment256ResidentialFloorInterior,
} from './world/Apartment256Floors';
import { LOBBY_RECEPTION_DIALOGUES } from './i18n/lobbyReceptionDialogues';
import {
  createRabbitHomeInteriorManager,
  type RabbitHomeRoomInstance,
} from './world/RabbitHomeInterior';
import {
  getRabbitHomeOwnerProfile,
  RABBIT_HOME_SPEC_BY_ID,
  RABBIT_HOME_SPECS,
} from './world/rabbitHomesData';
import { HomeGatheringManager } from './entities/HomeGatheringManager';
import {
  HOME_GATHERING_COPY,
  type HomeGatheringActivity,
} from './i18n/homeGatheringDialogues';
import { WEST_COTTAGE_BED_STYLE } from './textures/bedBlanketTextures';
import type { KungFuPose } from './entities/RabbitDoll';
import { getLondonEyeFloorHeight } from './world/LondonEyeWheel';
import {
  getBalloonFieldFloorHeight,
  resolveBalloonPadExclusion,
  type BalloonFlightPhase,
  type HotAirBalloon,
} from './world/HotAirBalloonField';
import {
  applyHomeActivityAnimation,
  bindRabbitHomes,
  cancelNpcBbq,
  cancelNpcClothingStall,
  cancelNpcMulledWine,
  cancelNpcPark,
  cancelNpcPlazaBench,
  cancelNpcPond,
  cancelNpcTreatShop,
  cancelRabbitHomeRoutine,
  cancelRabbitSnackEat,
  cancelRabbitWalkTreat,
  clearHomeActivityProps,
  clearInteraction,
  createRabbitFamily,
  HOME_TRESPASS_LINES,
  isRabbitAtHome,
  prepareRabbitForPhoto,
  releaseRabbitFromPhoto,
  resolveRabbitCollisions,
  startRabbitSnackEat,
  startRabbitWalkTreat,
  setOnBluebellHit,
  setOnIceCreamSplat,
  stepRabbitTowardTarget,
  triggerBunnyShove,
  triggerIceCreamFaceSplat,
  updateAutonomousRabbit,
  updateRabbitInteractions,
  type IndoorRoomId,
  type RabbitActor,
  type VehicleKind,
} from './entities/rabbitFamily';
import { ThorScarfEvent } from './entities/ThorScarfEvent';
import { WeddingCameraProp } from './entities/WeddingCameraProp';
import { LampRepairRoutine } from './entities/LampRepairRoutine';
import { BoatReturnRoutine } from './entities/BoatReturnRoutine';
import { BbqFoodReplaceRoutine } from './entities/BbqFoodReplaceRoutine';
import { ChristmasStallEvent } from './entities/ChristmasStallEvent';
import { RedCarpetCatwalkEvent } from './entities/RedCarpetCatwalkEvent';
import { FounderPatrolEvent } from './entities/FounderPatrolEvent';
import {
  BalloonCoupleManager,
  type BalloonCoupleEventMode,
} from './entities/BalloonCoupleManager';
import { LeungShopKickEvent } from './entities/LeungShopKickEvent';
import {
  BalloonFireworkEvent,
  type ShapedFireworkPattern,
} from './entities/BalloonFireworkEvent';
import { FounderIndoorManager, type FounderIndoorSpot } from './entities/FounderIndoorManager';
import { BathroomShowerManager, type BathroomActivity } from './entities/BathroomShowerManager';
import { ChiefLectureEvent } from './entities/ChiefLectureEvent';
import { DojoRaidEvent, type DojoRaidCameraDirective } from './entities/DojoRaidEvent';
import { AibaBandShowEvent } from './entities/AibaBandShowEvent';
import { OrbitFollowCamera } from './controls/OrbitFollowCamera';
import { PlayerController } from './controls/PlayerController';
import {
  ACTION_PAD_SLOTS,
  ALL_SELF_ACTIONS,
  DEFAULT_ACTION_PAD_CONFIG,
  MobileControls,
  type ActionPadConfig,
  type ActionPadSlotId,
  type SelfActionId,
} from './controls/MobileControls';
import { DialogueBox } from './ui/DialogueBox';
import { DialogueLog, type DialogueLogKind } from './ui/DialogueLog';
import { BackpackModal } from './ui/BackpackModal';
import { GiftPicker } from './ui/GiftPicker';
import { SeatedChatterSystem, type SeatedGroup } from './systems/SeatedChatterSystem';
import {
  getDoorRoomId,
  IndoorOccupancySystem,
} from './systems/IndoorOccupancySystem';
import { InteriorRegistry } from './systems/InteriorRegistry';
import { ActivityLeaseManager } from './systems/ActivityLeaseSystem';
import { EventCoordinator } from './systems/EventCoordinator';
import {
  processVehicleWorldImpacts,
  type VehicleImpactSpec,
} from './systems/VehicleCollisionSystem';
import { ClothingShopModal } from './ui/ClothingShopModal';
import { InventorySystem } from './systems/InventorySystem';
import {
  BBQ_FOOD_TO_ITEM_ID,
  getItemDef,
  getItemName,
  type EquipmentSlot,
} from './data/items';
import { CozyCar } from './entities/CozyCar';
import { CozyLamborghini } from './entities/CozyLamborghini';
import { IceCreamTruck } from './entities/IceCreamTruck';
import { LakeBoats } from './entities/LakeBoats';
import { PicnicGatheringManager } from './entities/PicnicGatheringManager';
import { CozyBike } from './entities/CozyBike';
import { CozyBus } from './entities/CozyBus';
import {
  AURORA_IGLOOS_CENTER,
  BIG_LAKE_CENTER,
  getTerrainHeight,
  LONDON_EYE_CENTER,
  POND_CENTER,
  POND_RADIUS,
  sampleRingRoadPoint,
} from './world/terrain';
import {
  getComputerTimeOfDay,
  SkyAtmosphere,
  TIME_OF_DAY_PRESETS,
  type TimeOfDay,
  type TimeOfDayMode,
} from './world/timeOfDay';
import { getLocale, setLocale, t, type BbqFoodId, type Locale } from './i18n/translations';
import {
  getQualityConfig,
  IS_MOBILE,
  loadInitialQualityPreset,
  QUALITY_STORAGE_KEY,
  type QualityPreset,
} from './config/performance';
import { BackgroundMusicSystem, type BgmTrackId } from './systems/BackgroundMusicSystem';
import { VoiceTtsSystem } from './systems/VoiceTtsSystem';
import { VehicleAudioSystem } from './systems/VehicleAudioSystem';
import { SoundEffectsSystem } from './systems/SoundEffectsSystem';

const TIME_MODE_STORAGE_KEY = 'rabbit-kingdom-time-mode';

function loadInitialTimeMode(): TimeOfDayMode {
  try {
    const saved = window.localStorage.getItem(TIME_MODE_STORAGE_KEY);
    if (
      saved === 'auto' ||
      saved === 'morning' ||
      saved === 'afternoon' ||
      saved === 'dusk' ||
      saved === 'night'
    ) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

function init(): void {
  const canvas = document.getElementById('scene-canvas') as HTMLCanvasElement;
  const switcherEl = document.getElementById('rabbit-switcher') as HTMLElement;

  const isMobileDevice = IS_MOBILE;
  let qualityPreset: QualityPreset = loadInitialQualityPreset();
  const initialQuality = getQualityConfig(qualityPreset);

  // --- Renderer ---
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobileDevice,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, initialQuality.maxPixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = initialQuality.shadowsEnabled;
  renderer.shadowMap.type = initialQuality.softShadows
    ? THREE.PCFSoftShadowMap
    : THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  // --- Scene & Atmospheric Pastel Fog ---
  const scene = new THREE.Scene();
  let timeOfDayMode: TimeOfDayMode = loadInitialTimeMode();
  let activeTimeOfDay: TimeOfDay =
    timeOfDayMode === 'auto' ? getComputerTimeOfDay() : timeOfDayMode;
  const initialPreset = TIME_OF_DAY_PRESETS[activeTimeOfDay];

  const outdoorBg = initialPreset.bgColor.clone();
  const indoorBg = new THREE.Color('#2d2536');
  const outdoorFog = new THREE.Fog(
    initialPreset.fogColor.getHex(),
    initialQuality.fogNear,
    initialQuality.fogFar
  );
  scene.background = outdoorBg;
  scene.fog = outdoorFog;
  const skyAtmosphere = new SkyAtmosphere(scene, initialPreset);

  // --- Camera ---
  const getResponsiveFov = (): number =>
    window.innerWidth / Math.max(1, window.innerHeight) < 0.85 ? 58 : 50;
  const camera = new THREE.PerspectiveCamera(
    getResponsiveFov(),
    window.innerWidth / window.innerHeight,
    0.1,
    220
  );

  // --- Warm Sunlit Storybook Lighting ---
  const hemiLight = new THREE.HemisphereLight('#fffaf2', '#97c785', 1.15);
  scene.add(hemiLight);

  // On-camera speedlight flash used during Polaroid photo capture so the saved photo itself is flash-lit!
  const photoCaptureFlashLight = new THREE.PointLight('#fffdf4', 0, 26, 1.1);
  scene.add(photoCaptureFlashLight);

  const sunLight = new THREE.DirectionalLight('#fff2d9', 1.95);
  sunLight.position.set(22, 30, 18);
  sunLight.castShadow = initialQuality.shadowsEnabled;
  sunLight.shadow.mapSize.set(initialQuality.shadowMapSize, initialQuality.shadowMapSize);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 90;
  sunLight.shadow.camera.left = -32;
  sunLight.shadow.camera.right = 32;
  sunLight.shadow.camera.top = 32;
  sunLight.shadow.camera.bottom = -32;
  sunLight.shadow.bias = -0.0006;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);

  // Gentle cool-pink fill from opposite side to accentuate plush fur sheen
  const rimLight = new THREE.DirectionalLight('#ffe4ec', 0.55);
  rimLight.position.set(-18, 14, -16);
  scene.add(rimLight);

  // --- World, Cottage Interior, Cozy Car & Rabbit Family ---
  const village = buildCottageVillage(scene);
  village.setMaxLampLights(initialQuality.maxLampLights);
  skyAtmosphere.update(
    initialPreset,
    0,
    0,
    {
      sunLight,
      hemiLight,
      rimLight,
      outdoorFog,
      outdoorBg,
      renderer,
      isIndoors: false,
    },
    true
  );
  village.setAtmosphere(
    skyAtmosphere.state.lampFactor,
    skyAtmosphere.state.windowFactor,
    skyAtmosphere.state.cloudColor,
    skyAtmosphere.state.cloudEmissive,
    skyAtmosphere.state.cloudEmissiveIntensity
  );
  const interiorRegistry = new InteriorRegistry(scene);
  const interiorLazy = interiorRegistry.register('cottage', buildCottageInterior);
  const interior = interiorLazy.proxy;
  const chapelInteriorLazy = interiorRegistry.register('chapel', buildChapelInterior);
  const chapelInterior = chapelInteriorLazy.proxy;
  const gymInteriorLazy = interiorRegistry.register('gym', buildBoxingGymInterior);
  const gymInterior = gymInteriorLazy.proxy;
  const officeInteriorLazy = interiorRegistry.register('office', buildChiefOfficeInterior);
  const officeInterior = officeInteriorLazy.proxy;
  const mathAcademyInteriorLazy = interiorRegistry.register(
    'mathAcademy',
    buildMathAcademyInterior
  );
  const mathAcademyInterior = mathAcademyInteriorLazy.proxy;
  const mathQuizModal = new MathAcademyQuizModal({
    onOpenChange: (isOpen) => {
      if (isOpen) {
        sfxSystem.playUiOpen();
      }
    },
    onClickOption: () => {
      sfxSystem.playUiClick();
    },
    onComplete: () => {
      sfxSystem.playApplause();
    },
  });
  const lobby256InteriorLazy = interiorRegistry.register(
    'lobby256',
    buildApartment256LobbyInterior,
    { group: 'apartment256', onLeave: (inst) => inst.onLeaveLobby() }
  );
  const lobby256Interior = lobby256InteriorLazy.proxy;
  const floor11InteriorLazy = interiorRegistry.register(
    'floor11',
    buildApartment256Floor11Interior,
    { group: 'apartment256' }
  );
  const floor11Interior = floor11InteriorLazy.proxy;
  const floor10InteriorLazy = interiorRegistry.register(
    'floor10',
    buildApartment256Floor10Interior,
    { group: 'apartment256', onLeave: (inst) => inst.onLeave() }
  );
  const floor10Interior = floor10InteriorLazy.proxy;
  const floor9InteriorLazy = interiorRegistry.register(
    'floor9',
    buildApartment256Floor9Interior,
    { group: 'apartment256' }
  );
  const floor9Interior = floor9InteriorLazy.proxy;
  const floor8InteriorLazy = interiorRegistry.register(
    'floor8',
    buildApartment256Floor8Interior,
    { group: 'apartment256', onLeave: (inst) => inst.onLeave() }
  );
  const floor8Interior = floor8InteriorLazy.proxy;
  const floor7InteriorLazy = interiorRegistry.register(
    'floor7',
    buildApartment256Floor7Interior,
    { group: 'apartment256', onLeave: (inst) => inst.onLeave() }
  );
  const floor7Interior = floor7InteriorLazy.proxy;
  const floor6InteriorLazy = interiorRegistry.register(
    'floor6',
    buildApartment256Floor6Interior,
    { group: 'apartment256', onLeave: (inst) => inst.onLeave() }
  );
  const floor6Interior = floor6InteriorLazy.proxy;
  const floor5InteriorLazy = interiorRegistry.register(
    'floor5',
    buildApartment256Floor5Interior,
    { group: 'apartment256', onLeave: (inst) => inst.onLeave() }
  );
  const floor5Interior = floor5InteriorLazy.proxy;
  const floor4InteriorLazy = interiorRegistry.register(
    'floor4',
    buildApartment256Floor4Interior,
    { group: 'apartment256', onLeave: (inst) => inst.onLeave() }
  );
  const floor4Interior = floor4InteriorLazy.proxy;
  const floor3InteriorLazy = interiorRegistry.register(
    'floor3',
    buildApartment256Floor3Interior,
    { group: 'apartment256', onLeave: (inst) => inst.onLeave() }
  );
  const floor3Interior = floor3InteriorLazy.proxy;
  const rabbitHomeInteriors = createRabbitHomeInteriorManager();
  scene.add(rabbitHomeInteriors.root);
  const rabbits: RabbitActor[] = createRabbitFamily(scene);
  bindRabbitHomes(rabbits, village.rabbitHomes, 0);
  const homeGathering = new HomeGatheringManager(rabbits, village.rabbitHomes);
  const picnicGathering = new PicnicGatheringManager(rabbits);
  scene.add(picnicGathering.root);
  const lastOccupiedHomes = new Map<string, boolean>();
  const lastGatheringHomes = new Map<string, HomeGatheringActivity | null>();
  const lastAtHomeFlags: boolean[] = rabbits.map(() => false);
  const lastAtGatheringFlags: boolean[] = rabbits.map(() => false);
  let lastGatheringPillKey = '';
  for (const spec of RABBIT_HOME_SPECS) {
    const anyInside =
      spec.homeId === 'oilKingsPalace' ||
      rabbits.some(
        (r) => r.homeRoutine === 'atHomeInside' && r.currentHomeTargetId === spec.homeId
      );
    lastOccupiedHomes.set(spec.homeId, anyInside);
    lastGatheringHomes.set(spec.homeId, null);
    village.setRabbitHomeOccupied(spec.homeId, anyInside);
  }
  const indoorOccupancy = new IndoorOccupancySystem(rabbits, village.cottageDoors, 0);
  // 皓皓兔 starts on duty at the 256 Residence reception desk (visible inside 256 Lobby, seamlessly playable when selected!)
  const haohaoActor = rabbits.find((r) => r.doll.config.id === 'haohao') ?? null;
  if (haohaoActor) {
    haohaoActor.indoorRoom = 'lobby256';
    haohaoActor.doll.root.visible = false;
  }
  const car = new CozyCar(
    village.parkingSpots.car.x,
    village.parkingSpots.car.z,
    village.parkingSpots.car.yaw
  );
  scene.add(car.root);
  const lambo = new CozyLamborghini(
    village.parkingSpots.lambo.x,
    village.parkingSpots.lambo.z,
    village.parkingSpots.lambo.yaw
  );
  scene.add(lambo.root);
  const iceCreamTruck = new IceCreamTruck(
    village.parkingSpots.iceCream.x,
    village.parkingSpots.iceCream.z,
    village.parkingSpots.iceCream.yaw
  );
  scene.add(iceCreamTruck.root);
  const bike = new CozyBike(
    village.parkingSpots.bike.x,
    village.parkingSpots.bike.z,
    village.parkingSpots.bike.yaw
  );
  scene.add(bike.root);
  const boats = new LakeBoats();
  scene.add(boats.root);
  const bus = new CozyBus(
    village.parkingSpots.bus.x,
    village.parkingSpots.bus.z,
    village.parkingSpots.bus.yaw
  );
  scene.add(bus.root);
  // Cooldown between autonomous NPC crashes into 聖誕兔's Christmas stall (player-driven crashes always work)
  let npcStallCrashCooldown = 75 + Math.random() * 45;
  const heavyVehicleImpactSpecs: VehicleImpactSpec[] = [
    {
      vehicle: car,
      radius: 1.35,
      lampSpeedRetention: 0.72,
      stallSpeedRetention: 0.55,
      canSmashStall: () => (isDriving && drivenCarKind === 'car') || npcStallCrashCooldown <= 0,
    },
    {
      vehicle: lambo,
      radius: 1.45,
      lampSpeedRetention: 0.72,
      stallSpeedRetention: 0.55,
      canSmashStall: () => (isDriving && drivenCarKind === 'lambo') || npcStallCrashCooldown <= 0,
    },
    {
      vehicle: bus,
      radius: 1.75,
      lampSpeedRetention: 0.86,
      stallSpeedRetention: 0.72,
      canSmashStall: () => playerBusRole === 'driver' || npcStallCrashCooldown <= 0,
    },
  ];
  const thorScarf = new ThorScarfEvent(scene);
  const inventory = new InventorySystem(rabbits.map((r) => r.doll.config));
  for (const r of rabbits) {
    r.doll.applyEquipment(inventory.getEquipped(r.doll.config.id));
  }
  setOnBluebellHit((actor) => {
    if (inventory.getEquipped(actor.doll.config.id).neckFace === 'neck_red_scarf') {
      thorScarf.trigger(actor);
    }
  });
  let playerIceCreamSplatCloudTimer = 0;
  setOnIceCreamSplat((prankster, victim) => {
    sfxSystem.playShove();
    if (prankster === rabbits[activeIndex] || victim === rabbits[activeIndex]) {
      playerIceCreamSplatCloudTimer = 4.6;
    }
  });
  const activityLeases = new ActivityLeaseManager();
  const weddingCamera = new WeddingCameraProp(scene);
  const lampRepair = new LampRepairRoutine(
    rabbits.filter(
      (r) =>
        r.doll.config.id === 'heartie' ||
        r.doll.config.id === 'clover' ||
        r.doll.config.id === 'peachy'
    ),
    village,
    activityLeases
  );
  const boatReturn = new BoatReturnRoutine(
    rabbits.filter(
      (r) =>
        r.doll.config.id === 'heartie' ||
        r.doll.config.id === 'clover' ||
        r.doll.config.id === 'peachy'
    ),
    boats,
    village
  );
  const bbqReplace = new BbqFoodReplaceRoutine(
    rabbits.find((r) => r.doll.config.id === 'clover') ?? null,
    village,
    activityLeases
  );
  const stallEvent = new ChristmasStallEvent(rabbits, village.christmasStall, village.colliders);
  const catwalkEvent = new RedCarpetCatwalkEvent(rabbits, village.colliders);
  const balloonCouple = new BalloonCoupleManager(
    village.root,
    village.balloonField,
    village.auroraIglooBeds,
    (balloonIndex, seatIndex) => {
      for (const st of balloonRiders.values()) {
        if (st.balloonIndex === balloonIndex && st.seatIndex === seatIndex) return true;
      }
      return false;
    },
    () => syncBalloonOccupancies(),
    activeTimeOfDay,
    lambo
  );
  // Share the single outdoor FounderWangDoll & FounderLeungDoll with BalloonCoupleManager!
  const founderPatrolEvent = new FounderPatrolEvent(
    village.root,
    rabbits,
    village.colliders,
    balloonCouple.wang,
    balloonCouple.leung
  );
  founderPatrolEvent.onPatrolStart = () => {
    balloonCouple.yieldToPatrol();
  };
  founderPatrolEvent.onPatrolFinished = () => {
    balloonCouple.resumeAfterPatrol(
      activeTimeOfDay === 'night',
      activeTimeOfDay === 'morning',
      playerAuroraBedIndex
    );
  };
  const leungShopKickEvent = new LeungShopKickEvent();
  const leungAdvisorPraiseAt = new WeakMap<RabbitActor, number>();
  let leungAdvisorInviteTimer = 2.0;
  let leungSellerDiscountTimer = 6.5 + Math.random() * 3.0;
  let leungInteractingSeller: RabbitActor | null = null;
  const balloonFireworks = new BalloonFireworkEvent(scene, rabbits, village.colliders);
  const balloonFireworkPosTmp = new THREE.Vector3();
  const balloonFireworkCenterTmp = new THREE.Vector3();
  let balloonCinemaCamEnabled = false;
  let balloonCinemaEndedAfterPhoto = false;
  let balloonCinemaEnterBlend = 0;
  let balloonCinemaExitBlend = 0;
  let wasBalloonCinemaActive = false;
  const balloonCinemaFerrisTracked = new Set<RabbitActor>();
  let balloonCinemaFerrisTarget: RabbitActor | null = null;
  let balloonCinemaFerrisHoldTimer = 0;
  let balloonCinemaHiddenActor: RabbitActor | null = null;
  let balloonPrepMovieModeActive = false;
  let balloonCinemaLookDownBlend = 0;
  let fireworkShowStartedForCouple = false;
  let balloonPostFireworkSlowdown = false;
  let balloonCinemaLaunchCaptionTimer = 0;
  let lastBalloonFwPhaseForCaption: string = 'idle';
  const balloonCinemaCamPos = new THREE.Vector3();
  const balloonCinemaLookAt = new THREE.Vector3();
  const balloonCinemaLauncherTmp = new THREE.Vector3();
  const balloonCinemaFwTmp = new THREE.Vector3();
  const balloonCinemaBasketTmp = new THREE.Vector3();
  const setBalloonPrepMovieMode = (active: boolean): void => {
    if (balloonPrepMovieModeActive === active) return;
    balloonPrepMovieModeActive = active;
    balloonCinemaLetterboxEl.classList.toggle('active', active);
    balloonCinemaLetterboxEl.setAttribute('aria-hidden', active ? 'false' : 'true');
    if (active) {
      appEl.classList.add('cinematic-mode');
    } else if (!dojoRaidEvent.isActive() && !isProposalCinematicActive()) {
      appEl.classList.remove('cinematic-mode');
    }
  };
  const syncBalloonCinemaActorVisibility = (
    shouldHide: boolean,
    actor: RabbitActor
  ): void => {
    if (shouldHide) {
      if (balloonCinemaHiddenActor && balloonCinemaHiddenActor !== actor) {
        balloonCinemaHiddenActor.doll.root.visible = true;
      }
      actor.doll.root.visible = false;
      balloonCinemaHiddenActor = actor;
    } else if (balloonCinemaHiddenActor) {
      balloonCinemaHiddenActor.doll.root.visible = true;
      balloonCinemaHiddenActor = null;
    }
  };
  const balloonCloudSlotState = {
    active: false,
    leftVisible: false,
    leftKey: '',
    rightVisible: false,
    rightKey: '',
  };
  const syncBalloonCinema2dClouds = (active: boolean, leungOnLeft: boolean): void => {
    balloonCouple.leung.dialogueCloud.setSuppressedFor2dHud(active);
    balloonCouple.wang.dialogueCloud.setSuppressedFor2dHud(active);

    if (!active) {
      if (!balloonCloudSlotState.active) return;
      balloonCloudSlotState.active = false;
      balloonCinemaCloudsEl.setAttribute('aria-hidden', 'true');
      if (balloonCloudSlotState.leftVisible) {
        balloonCloudSlotState.leftVisible = false;
        balloonCloudLeftEl.classList.remove('visible');
        balloonCloudLeftEl.setAttribute('aria-hidden', 'true');
      }
      if (balloonCloudSlotState.rightVisible) {
        balloonCloudSlotState.rightVisible = false;
        balloonCloudRightEl.classList.remove('visible');
        balloonCloudRightEl.setAttribute('aria-hidden', 'true');
      }
      return;
    }

    if (!balloonCloudSlotState.active) {
      balloonCloudSlotState.active = true;
      balloonCinemaCloudsEl.setAttribute('aria-hidden', 'false');
    }

    const tr = t();
    const leungSpeaker = {
      name: tr.founderLeung.name,
      dot: '#f28fa8',
      visible: balloonCouple.leung.root.visible && balloonCouple.leung.dialogueCloud.isVisiblyShowing(),
      text: balloonCouple.leung.dialogueCloud.getCurrentText(),
    };
    const wangSpeaker = {
      name: tr.founderPatrol.founderName,
      dot: '#232730',
      visible: balloonCouple.wang.root.visible && balloonCouple.wang.dialogueCloud.isVisiblyShowing(),
      text: balloonCouple.wang.dialogueCloud.getCurrentText(),
    };

    const leftSpeaker = leungOnLeft ? leungSpeaker : wangSpeaker;
    const rightSpeaker = leungOnLeft ? wangSpeaker : leungSpeaker;

    const leftShow = leftSpeaker.visible && leftSpeaker.text.length > 0;
    if (leftShow) {
      const key = `${leftSpeaker.name}|${leftSpeaker.dot}|${leftSpeaker.text}`;
      if (key !== balloonCloudSlotState.leftKey) {
        balloonCloudSlotState.leftKey = key;
        balloonCloudLeftDotEl.style.background = leftSpeaker.dot;
        balloonCloudLeftNameEl.textContent = leftSpeaker.name;
        balloonCloudLeftTextEl.textContent = leftSpeaker.text;
      }
    }
    if (leftShow !== balloonCloudSlotState.leftVisible) {
      balloonCloudSlotState.leftVisible = leftShow;
      balloonCloudLeftEl.classList.toggle('visible', leftShow);
      balloonCloudLeftEl.setAttribute('aria-hidden', leftShow ? 'false' : 'true');
    }

    const rightShow = rightSpeaker.visible && rightSpeaker.text.length > 0;
    if (rightShow) {
      const key = `${rightSpeaker.name}|${rightSpeaker.dot}|${rightSpeaker.text}`;
      if (key !== balloonCloudSlotState.rightKey) {
        balloonCloudSlotState.rightKey = key;
        balloonCloudRightDotEl.style.background = rightSpeaker.dot;
        balloonCloudRightNameEl.textContent = rightSpeaker.name;
        balloonCloudRightTextEl.textContent = rightSpeaker.text;
      }
    }
    if (rightShow !== balloonCloudSlotState.rightVisible) {
      balloonCloudSlotState.rightVisible = rightShow;
      balloonCloudRightEl.classList.toggle('visible', rightShow);
      balloonCloudRightEl.setAttribute('aria-hidden', rightShow ? 'false' : 'true');
    }
  };
  type BalloonCouplePhotoStage =
    | 'idle'
    | 'asking'
    | 'accepting'
    | 'aiming'
    | 'snapping'
    | 'viewing'
    | 'thanks'
    | 'champagneShake'
    | 'champagnePop'
    | 'champagnePourLeung'
    | 'champagnePourWang'
    | 'champagnePourSelf'
    | 'champagneToast';
  const balloonCouplePhoto = {
    stage: 'idle' as BalloonCouplePhotoStage,
    timer: 0,
    stageDuration: 1,
    actor: null as RabbitActor | null,
    balloonIndex: -1,
    shotsTaken: 0,
    playerCloudTimer: 0,
    pendingCapture: false,
    polaroidDelayTimeout: null as number | null,
    polaroidAutoStowTimeout: null as number | null,
    polaroidStowFinishTimeout: null as number | null,
    photoAwarded: false,
    toastClinked: false,
  };
  let savedBalloonCouplePhotoUrl: string | null = null;
  try {
    savedBalloonCouplePhotoUrl = window.localStorage.getItem('rk_balloon_couple_photo_v1');
  } catch {
    savedBalloonCouplePhotoUrl = null;
  }
  // Golden 3D sparkle starburst at the center of the three champagne flutes when they clink ("乾杯!")
  const toastSparkGroup = new THREE.Group();
  toastSparkGroup.visible = false;
  scene.add(toastSparkGroup);
  const toastSparkParticles: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    vel: THREE.Vector3;
    life: number;
    maxLife: number;
  }> = [];
  {
    const sparkGeo = new THREE.OctahedronGeometry(0.052, 0);
    const sparkPalette = [0xfff8cc, 0xffe066, 0xffc83d, 0xffffff];
    for (let i = 0; i < 16; i++) {
      const sMat = new THREE.MeshBasicMaterial({
        color: sparkPalette[i % sparkPalette.length],
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      });
      const sMesh = new THREE.Mesh(sparkGeo, sMat);
      sMesh.scale.setScalar(0.001);
      toastSparkGroup.add(sMesh);
      toastSparkParticles.push({
        mesh: sMesh,
        mat: sMat,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.7,
      });
    }
  }
  const triggerToastSparkBurst = (cx: number, cy: number, cz: number) => {
    toastSparkGroup.position.set(cx, cy, cz);
    toastSparkGroup.visible = true;
    for (let i = 0; i < toastSparkParticles.length; i++) {
      const p = toastSparkParticles[i];
      const ang = (i / toastSparkParticles.length) * Math.PI * 2 + Math.random() * 0.35;
      const elev = (Math.random() - 0.25) * 1.1;
      const spd = 0.75 + Math.random() * 0.95;
      p.mesh.position.set(0, 0, 0);
      p.vel.set(Math.cos(ang) * spd, elev + 0.55, Math.sin(ang) * spd);
      p.life = 0.001;
      p.maxLife = 0.65 + Math.random() * 0.35;
      p.mat.opacity = 1;
    }
  };
  const cancelBalloonCouplePhoto = () => {
    if (balloonCouplePhoto.polaroidDelayTimeout !== null) {
      window.clearTimeout(balloonCouplePhoto.polaroidDelayTimeout);
      balloonCouplePhoto.polaroidDelayTimeout = null;
    }
    if (balloonCouplePhoto.polaroidAutoStowTimeout !== null) {
      window.clearTimeout(balloonCouplePhoto.polaroidAutoStowTimeout);
      balloonCouplePhoto.polaroidAutoStowTimeout = null;
    }
    if (balloonCouplePhoto.polaroidStowFinishTimeout !== null) {
      window.clearTimeout(balloonCouplePhoto.polaroidStowFinishTimeout);
      balloonCouplePhoto.polaroidStowFinishTimeout = null;
    }
    if (balloonCouplePhoto.actor) {
      balloonCouplePhoto.actor.doll.setCameraVisible(false);
      balloonCouplePhoto.actor.doll.setChampagneBottleVisible(false);
      balloonCouplePhoto.actor.doll.setChampagneFluteVisible(false);
      balloonCouplePhoto.actor = null;
    }
    balloonCouple.leung.setChampagneFluteVisible(false);
    balloonCouple.wang.setChampagneFluteVisible(false);
    toastSparkGroup.visible = false;
    balloonCouplePhoto.stage = 'idle';
    balloonCouplePhoto.timer = 0;
    balloonCouplePhoto.stageDuration = 1;
    balloonCouplePhoto.balloonIndex = -1;
    balloonCouplePhoto.shotsTaken = 0;
    balloonCouplePhoto.playerCloudTimer = 0;
    balloonCouplePhoto.pendingCapture = false;
    balloonCouplePhoto.photoAwarded = false;
    balloonCouplePhoto.toastClinked = false;
  };
  const founderIndoor = new FounderIndoorManager(interior, rabbits);
  const bathroomShower = new BathroomShowerManager(interior, rabbits);
  const chiefLecture = new ChiefLectureEvent(rabbits, village.cottageDoors, village.colliders, 0);
  stallEvent.isActorBlocked = (actor) => chiefLecture.isActiveFor(actor);
  stallEvent.onBluebellCaughtStealing = () =>
    chiefLecture.triggerFromStallTheft({
      isPlayerIndoors: isIndoors,
      activeActor: rabbits[activeIndex],
      isBusyGlobal:
        isWeddingPhotoActive ||
        dojoRaidEvent.isActive() ||
        isProposalCinematicActive(),
      canStartChief: canStartChiefLectureActor,
      prepareActor: (actor) => {
        founderPatrolEvent.releaseActor(actor);
        boatReturn.cancel(actor);
        lampRepair.cancel(actor);
        bbqReplace.cancel(actor);
        balloonFireworks.cancel(actor);
        village.releaseSnowPianoRabbit(actor);
        cancelNpcPlazaBench(actor, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
        indoorOccupancy.exitIndoorToOutdoor(actor, false, village.colliders, 45);
      },
    });
  if (chiefLecture.isLecturingInside()) {
    if (chiefLecture.sleepy) {
      indoorOccupancy.claimIndoorActorForPlayer(chiefLecture.sleepy);
      chiefLecture.sleepy.indoorRoom = 'office';
      chiefLecture.sleepy.doll.root.visible = false;
    }
  }
  if (import.meta.env.DEV) {
    const devParams = new URLSearchParams(window.location.search);
    const devSpot = devParams.get('founderSpot');
    if (
      devSpot === 'bedPhone' ||
      devSpot === 'treadmill' ||
      devSpot === 'sofaTvAliens' ||
      devSpot === 'kitchenDining' ||
      devSpot === 'kitchenWeirdCook'
    ) {
      founderIndoor.setSpotForDev(devSpot);
      founderPatrolEvent.delayNextPatrol(180);
    }
    const devBather = devParams.get('bathroomBather');
    const devBathMode = devParams.get('bathroomMode');
    if (devBather || devBathMode) {
      const mode: BathroomActivity = devBathMode === 'toilet' ? 'toilet' : 'shower';
      const id = !devBather || devBather === '1' || devBather === 'true' ? 'any' : devBather;
      bathroomShower.setBatherForDev(id, mode);
    }
    const devChiefLecture = devParams.get('chiefLecture');
    if (devChiefLecture === 'inside' || devChiefLecture === 'outdoor') {
      chiefLecture.triggerForDev(devChiefLecture, false, (a) => {
        indoorOccupancy.exitIndoorToOutdoor(a, false, village.colliders, 45);
      });
    }
    (window as unknown as Record<string, unknown>).__setFounderIndoorSpot = (
      spot: FounderIndoorSpot
    ) => {
      founderPatrolEvent.cancelAll();
      founderIndoor.setSpotForDev(spot);
    };
    (window as unknown as Record<string, unknown>).__setBathroomBather = (
      rabbitId: string | null,
      activity: BathroomActivity = 'shower'
    ) => {
      bathroomShower.setBatherForDev(rabbitId, activity);
    };
    (window as unknown as Record<string, unknown>).__triggerChiefLecture = (
      mode: 'inside' | 'outdoor'
    ) => {
      chiefLecture.triggerForDev(mode, isIndoors, (a) => {
        indoorOccupancy.exitIndoorToOutdoor(a, isIndoors, village.colliders, 45);
      });
    };
    (window as unknown as Record<string, unknown>).__enterKitchenRoom = (
      goToBathroom = false
    ) => {
      const kitchenDoor = village.cottageDoors.find(
        (d) => d.kind === 'cottage' && d.interiorStyle === 'kitchen'
      );
      if (!kitchenDoor) return false;
      if (isIndoors) exitCottage();
      enterCottage(kitchenDoor);
      if (goToBathroom) enterKitchenBathroom();
      return true;
    };
  }
  const dojoRaidEvent = new DojoRaidEvent(
    scene,
    village.boxingRingCenter,
    village.boxingStageTopCenter,
    rabbits,
    village.colliders,
    () => {
      cameraFlashEl.classList.add('active');
      window.setTimeout(() => cameraFlashEl.classList.remove('active'), 160);
    }
  );
  const aibaBandShowEvent = new AibaBandShowEvent(
    scene,
    village.boxingStageTopCenter,
    rabbits,
    village.colliders,
    () => bgmSystem.isEnabled(),
    () => bgmSystem.getVolume()
  );
  const eventCoordinator = new EventCoordinator(undefined, {
    initialDelay: 12,
    rollInterval: [14, 24],
    postEventQuiet: [10, 18],
    retryDelay: 5,
  });
  eventCoordinator.register({
    id: 'dojoRaid',
    lane: 'cinematic',
    isActive: () => dojoRaidEvent.isActive(),
  });
  eventCoordinator.register({
    id: 'aibaBandShow',
    lane: 'ambient',
    isActive: () => aibaBandShowEvent.isActive(),
  });
  eventCoordinator.register({
    id: 'weddingPhoto',
    lane: 'cinematic',
    isActive: () => isWeddingPhotoActive,
  });
  eventCoordinator.register({
    id: 'proposal',
    lane: 'cinematic',
    isActive: () => isProposalCinematicActive(),
  });
  eventCoordinator.register({
    id: 'christmasStall',
    lane: 'ambient',
    isActive: () => stallEvent.isActive(),
  });
  eventCoordinator.register({
    id: 'catwalk',
    lane: 'ambient',
    isActive: () => catwalkEvent.isActive(),
  });
  eventCoordinator.register({
    id: 'founderPatrol',
    lane: 'ambient',
    isActive: () => founderPatrolEvent.isActive(),
  });
  eventCoordinator.register({
    id: 'leungKick',
    lane: 'ambient',
    isActive: () => leungShopKickEvent.isActive(),
  });
  eventCoordinator.register({
    id: 'chiefLecture',
    lane: 'ambient',
    isActive: () => chiefLecture.getPhase() !== 'idle',
  });
  eventCoordinator.register({
    id: 'balloonFireworks',
    lane: 'maintenance',
    isActive: () => balloonFireworks.isFireworksVisible(),
  });

  // Hand autonomous ambient event pacing to EventCoordinator's unified Director dice roll
  // (global heartbeat interval + per-event cooldowns + starvation & player-proximity weighting).
  // Conditional triggers (e.g. stall theft -> chiefLecture, stall broken, balloon fireworks,
  // Leung shop kick) and maintenance routines keep their immediate / dedicated checks.
  const cancelNpcRoutinesForEvent = (actor: RabbitActor) => {
    activityLeases.forceCancelAll(actor.doll.config.id);
    boatReturn.cancel(actor);
    lampRepair.cancel(actor);
    bbqReplace.cancel(actor);
    balloonFireworks.cancel(actor);
    village.releaseSnowPianoRabbit(actor);
    homeGathering.releaseActor(actor, false);
    picnicGathering.releaseActor(actor);
    cancelNpcPlazaBench(actor, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
  };
  catwalkEvent.externalScheduling = true;
  founderPatrolEvent.externalScheduling = true;
  chiefLecture.externalScheduling = true;

  eventCoordinator.registerDirectorEvent({
    id: 'catwalk',
    lane: 'ambient',
    baseWeight: 1.1,
    cooldownRange: [45, 75],
    initialDelay: 14,
    getFocusPoint: () => catwalkEvent.getFocusPoint(),
    canStart: () =>
      !isIndoors &&
      !isWeddingPhotoActive &&
      !eventCoordinator.isAnyCinematicActive(),
    tryStart: () =>
      catwalkEvent.tryStartFromDirector(rabbits[activeIndex], cancelNpcRoutinesForEvent),
  });
  eventCoordinator.registerDirectorEvent({
    id: 'founderPatrol',
    lane: 'ambient',
    baseWeight: 0.45,
    starvationBoostRate: 0.35,
    cooldownRange: [210, 330],
    initialDelay: 120,
    getFocusPoint: () => founderPatrolEvent.getFocusPoint(),
    canStart: () =>
      !isIndoors &&
      !eventCoordinator.isAnyCinematicActive() &&
      !balloonCouple.isBusyForPatrol() &&
      !village.isWangAtSnowPiano(),
    tryStart: () => {
      if (balloonCouple.isCoupleDrivingLambo()) {
        // Ask 王柏然 to drive to the village entrance (256斜對面) and park before patrolling
        balloonCouple.requestParkLamboForPatrol();
        return true;
      }
      founderPatrolEvent.startPatrol();
      return founderPatrolEvent.isActive();
    },
  });
  eventCoordinator.registerDirectorEvent({
    id: 'chiefLecture',
    lane: 'ambient',
    baseWeight: 1.6,
    cooldownRange: [45, 75],
    initialDelay: 14,
    getFocusPoint: () => chiefLecture.getFocusPoint(),
    canStart: () =>
      !isIndoors &&
      !eventCoordinator.isAnyCinematicActive() &&
      !stallEvent.isActive(),
    tryStart: () =>
      chiefLecture.tryStartFromDirector({
        activeActor: rabbits[activeIndex],
        playerPos: rabbits[activeIndex].doll.root.position,
        canStartForActor: canStartChiefLectureActor,
        prepareActorForChase: (actor) => {
          founderPatrolEvent.releaseActor(actor);
          cancelNpcRoutinesForEvent(actor);
          indoorOccupancy.exitIndoorToOutdoor(actor, false, village.colliders, 45);
        },
      }),
  });
  if (typeof window !== 'undefined') {
    const devSpotParam = new URLSearchParams(window.location.search).get('founderSpot');
    if (
      devSpotParam === 'bedPhone' ||
      devSpotParam === 'treadmill' ||
      devSpotParam === 'sofaTvAliens' ||
      devSpotParam === 'kitchenDining' ||
      devSpotParam === 'kitchenWeirdCook'
    ) {
      eventCoordinator.delayDirectorEvent('founderPatrol', 180, 0);
    }
  }
  const mulledWineSpots = getChristmasStallDrinkSpots();
  const clothingStallSellerSpot = getClothingStallSellerSpot();
  const clothingStallBrowseSpots = getClothingStallBrowseSpots();

  let activeIndex = 0;

  // --- Controls ---
  const followCamera = new OrbitFollowCamera(camera, canvas);
  const playerController = new PlayerController();
  let mobileHonkQueued = false;

  function tryBotherFounderWithHands(): boolean {
    const player = rabbits[activeIndex];
    if (dialogueBox.isOpen() || isGiftPickerOpen() || isWeddingPhotoActive) return false;
    if (isIndoors) {
      if (
        currentIndoorKind === 'cottage' &&
        !isSleeping &&
        !isRunningTreadmill &&
        !isSittingOnSofa &&
        !isUsingMacbook &&
        founderIndoor.isPlayerNearFounder(player.doll.root.position)
      ) {
        playerController.cancelKungFu();
        player.velocity.set(0, 0, 0);
        playerFounderBotherTimer = 0.65;
        if (founderIndoor.tryPlayerBother(player)) {
          playerFounderGreetCloudTimer = 3.4;
        }
        return true;
      }
      return false;
    }
    if (
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerPlazaBenchSeatIndex >= 0 ||
      isPlayerOnFerrisWheel() ||
      isPlayerOnHotAirBalloon() ||
      isPlayerInProposalGroundWait() ||
      player.vehicleTransition
    ) {
      return false;
    }
    const founderPos = founderPatrolEvent.getFounderPosition();
    if (founderPos && founderPos.distanceTo(player.doll.root.position) <= 4.0) {
      playerController.cancelKungFu();
      player.velocity.set(0, 0, 0);
      playerFounderBotherTimer = 0.65;
      if (founderPatrolEvent.tryPlayerKickGreeting(player)) {
        playerFounderGreetCloudTimer = 3.0;
      }
      return true;
    }
    return false;
  }

  function triggerPlayerShove(): void {
    const player = rabbits[activeIndex];
    if (dialogueBox.isOpen() || isGiftPickerOpen() || isWeddingPhotoActive) return;
    if (isIndoors) {
      tryBotherFounderWithHands();
      return;
    }
    if (
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerPlazaBenchSeatIndex >= 0 ||
      isPlayerOnFerrisWheel() ||
      isPlayerOnHotAirBalloon() ||
      isPlayerInProposalGroundWait() ||
      player.vehicleTransition
    )
      return;
    // Standing outside next to an occupied swing? Push the bunny on the swing instead of knocking them over!
    if (nearPushSwingIndex >= 0) {
      pushSwing(nearPushSwingIndex);
      return;
    }
    // Standing in front of 王柏然? Bother him with hands without flying away!
    if (nearTalkFounder && tryBotherFounderWithHands()) {
      return;
    }
    let target: RabbitActor | null = null;
    let bestDist = 2.8;
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        r.staysAtHome ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        (r.parkState === 'playing' &&
          r.parkSeatObject !== null &&
          (r.parkSpotKind === 'swing' || r.parkSpotKind === 'seesaw')) ||
        r.vehicleTransition ||
        r.knockedDownTimer > 0
      )
        continue;
      const d = r.doll.root.position.distanceTo(player.doll.root.position);
      if (d < bestDist) {
        bestDist = d;
        target = r;
      }
    }
    if (target) {
      if (player.walkTreatKind === 'iceCream') {
        triggerIceCreamFaceSplat(player, target);
      } else {
        triggerBunnyShove(player, target);
        sfxSystem.playShove();
      }
    } else {
      tryBotherFounderWithHands();
    }
  }

  const mobileControls = new MobileControls({
    onHopOrHonk: () => {
      if (dialogueBox.isOpen() || isGiftPickerOpen() || isPolaroidOpen() || isSettingsOpen()) return;
      if (isWeddingPhotoActive) {
        snapWeddingPhoto();
      } else if (isDriving || isBiking || playerBusRole === 'driver') {
        mobileHonkQueued = true;
      } else if (!isSleeping && !isRunningTreadmill && playerBusRole === 'none') {
        playerController.queueHop();
      }
    },
    onToggleHelicopter: () => {
      if (
        !dialogueBox.isOpen() &&
        !isGiftPickerOpen() &&
        !isPolaroidOpen() &&
        !isSettingsOpen() &&
        !isWeddingPhotoActive &&
        !isIndoors &&
        !isDriving &&
        !isBiking &&
        playerBusRole === 'none'
      ) {
        playerController.toggleHelicopter();
      }
    },
    onKungFu: () => {
      if (
        !dialogueBox.isOpen() &&
        !isGiftPickerOpen() &&
        !isPolaroidOpen() &&
        !isSettingsOpen() &&
        !isWeddingPhotoActive &&
        (!isIndoors || currentIndoorKind === 'gym' || currentIndoorKind === 'cottage') &&
        !isDriving &&
        !isBiking &&
        playerBusRole === 'none' &&
        !isRoasting
      ) {
        if (isIndoors && currentIndoorKind === 'gym' && playerGymDummyIndex >= 0) {
          gymInterior.triggerDummyHit(playerGymDummyIndex, 'kick', 1.2);
          playerGymCombo += 1;
          updateCottageHudText();
        } else if (tryBotherFounderWithHands()) {
          // Handled with hands in place (no flying kick!)
        } else if (!isIndoors || currentIndoorKind === 'gym') {
          playerController.triggerKungFu();
          if (isIndoors && currentIndoorKind === 'gym' && nearGymDummyIndex >= 0) {
            gymInterior.triggerDummyHit(nearGymDummyIndex, 'kick', 1.15);
          }
        }
      }
    },
    onShove: () => {
      triggerPlayerShove();
    },
  });

  // --- HUD Switcher Pills & i18n ---
  const pillButtons: HTMLButtonElement[] = [];
  const pillNameEls: HTMLSpanElement[] = [];

  const titleEl = document.getElementById('app-title') as HTMLElement;
  const subtitleEl = document.getElementById('app-subtitle') as HTMLElement;
  const ctrlMoveEl = document.getElementById('ctrl-move') as HTMLElement;
  const ctrlSprintEl = document.getElementById('ctrl-sprint') as HTMLElement;
  const ctrlHopEl = document.getElementById('ctrl-hop') as HTMLElement;
  const ctrlFlyEl = document.getElementById('ctrl-fly') as HTMLElement;
  const ctrlKungfuEl = document.getElementById('ctrl-kungfu') as HTMLElement;
  const ctrlOrbitKeyEl = document.getElementById('ctrl-orbit-key') as HTMLElement;
  const ctrlOrbitEl = document.getElementById('ctrl-orbit') as HTMLElement;
  const ctrlZoomEl = document.getElementById('ctrl-zoom') as HTMLElement;
  const ctrlLockBackEl = document.getElementById('ctrl-lock-back') as HTMLElement;
  const ctrlBackpackEl = document.getElementById('ctrl-backpack') as HTMLElement;
  const ctrlEquipmentEl = document.getElementById('ctrl-equipment') as HTMLElement;
  const backpackBtn = document.getElementById('backpack-btn') as HTMLButtonElement;
  const backpackBtnLabelEl = document.getElementById('backpack-btn-label') as HTMLElement;
  const backpackCountPillEl = document.getElementById('backpack-count-pill') as HTMLElement;
  const equipmentBtn = document.getElementById('equipment-btn') as HTMLButtonElement;
  const equipmentBtnLabelEl = document.getElementById('equipment-btn-label') as HTMLElement;
  const goHomeBtn = document.getElementById('go-home-btn') as HTMLButtonElement | null;
  const goHomeBtnLabelEl = document.getElementById('go-home-btn-label') as HTMLElement | null;
  const gatheringPillBtn = document.getElementById('gathering-pill-btn') as HTMLButtonElement | null;
  const gatheringPillLabelEl = document.getElementById('gathering-pill-label') as HTMLElement | null;
  const desktopZoomBarEl = document.getElementById('desktop-zoom-bar') as HTMLElement | null;
  const zoomInBtn = document.getElementById('zoom-in-btn') as HTMLButtonElement | null;
  const zoomOutBtn = document.getElementById('zoom-out-btn') as HTMLButtonElement | null;
  const zoomTrackEl = document.getElementById('zoom-track') as HTMLElement | null;
  const zoomFillEl = document.getElementById('zoom-fill') as HTMLElement | null;
  const zoomThumbEl = document.getElementById('zoom-thumb') as HTMLElement | null;
  const langZhBtn = document.getElementById('lang-zh') as HTMLButtonElement;
  const langEnBtn = document.getElementById('lang-en') as HTMLButtonElement;
  const backLockBtn = document.getElementById('back-lock-btn') as HTMLButtonElement;
  const settingsBtn = document.getElementById('settings-btn') as HTMLButtonElement;
  const settingsBtnLabelEl = document.getElementById('settings-btn-label') as HTMLElement;
  const settingsModalEl = document.getElementById('settings-modal') as HTMLElement;
  const settingsTitleEl = document.getElementById('settings-title') as HTMLElement;
  const settingsCloseBtn = document.getElementById('settings-close-btn') as HTMLButtonElement;
  const settingsTimeLabelEl = document.getElementById('settings-time-label') as HTMLElement;
  const settingsTimeHintEl = document.getElementById('settings-time-hint') as HTMLElement;
  const timeOptionButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-time-mode]')
  );
  const settingsQualityLabelEl = document.getElementById('settings-quality-label') as HTMLElement;
  const settingsQualityHintEl = document.getElementById('settings-quality-hint') as HTMLElement;
  const qualityOptionButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-quality-preset]')
  );
  const settingsBgmLabelEl = document.getElementById('settings-bgm-label') as HTMLElement;
  const bgmToggleBtn = document.getElementById('bgm-toggle-btn') as HTMLButtonElement;
  const bgmVolumeSlider = document.getElementById('bgm-volume-slider') as HTMLInputElement;
  const bgmVolumeValueEl = document.getElementById('bgm-volume-value') as HTMLElement;
  const bgmVolumeRowEl = document.getElementById('bgm-volume-row') as HTMLElement;
  const voiceTtsToggleBtn = document.getElementById('voice-tts-toggle-btn') as HTMLButtonElement;
  const voiceTtsVolumeSlider = document.getElementById('voice-tts-volume-slider') as HTMLInputElement;
  const voiceTtsVolumeValueEl = document.getElementById('voice-tts-volume-value') as HTMLElement;
  const voiceTtsVolumeRowEl = document.getElementById('voice-tts-volume-row') as HTMLElement;
  const sfxToggleBtn = document.getElementById('sfx-toggle-btn') as HTMLButtonElement;
  const sfxVolumeSlider = document.getElementById('sfx-volume-slider') as HTMLInputElement;
  const sfxVolumeValueEl = document.getElementById('sfx-volume-value') as HTMLElement;
  const sfxVolumeRowEl = document.getElementById('sfx-volume-row') as HTMLElement;
  type SettingsTabId = 'display' | 'audio' | 'controls' | 'data';
  const settingsTabButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-settings-tab]')
  );
  const settingsTabPanels = Array.from(
    document.querySelectorAll<HTMLElement>('[data-settings-panel]')
  );
  let activeSettingsTab: SettingsTabId = 'display';
  const bgmSystem = new BackgroundMusicSystem();
  const voiceTtsSystem = new VoiceTtsSystem();
  const vehicleAudioSystem = new VehicleAudioSystem();
  const sfxSystem = new SoundEffectsSystem(
    () => vehicleAudioSystem.isEnabled(),
    () => vehicleAudioSystem.getVolume()
  );

  playerController.onHop = () => sfxSystem.playHop();
  playerController.onFootstep = (indoor, sprinting) => sfxSystem.playFootstep(indoor, sprinting);
  playerController.onKungFuKick = () => {
    sfxSystem.playKungFuWhoosh();
    sfxSystem.playKungFuPunch(0.75);
  };

  aibaBandShowEvent.onApplause = () => {
    sfxSystem.playApplause();
  };
  aibaBandShowEvent.onShowStateChange = (active) => {
    village.setBandShowButtonActive(active);
    updateBandShowHudText();
  };

  dojoRaidEvent.onSoundCue = (cue) => {
    if (cue === 'gong') {
      sfxSystem.playKungFuGong();
    } else if (cue === 'whoosh') {
      sfxSystem.playKungFuWhoosh();
    } else if (cue === 'punch') {
      sfxSystem.playKungFuPunch();
    } else if (cue === 'heavyKO') {
      sfxSystem.playKungFuPunch(1.0);
      sfxSystem.playImpact();
    } else if (cue === 'woodSmash') {
      sfxSystem.playWoodSmash();
      sfxSystem.playKungFuPunch(0.8);
    } else if (cue === 'stinkBlast') {
      sfxSystem.playStinkBlast();
    } else if (cue === 'victoryCheer') {
      sfxSystem.playKungFuGong(0.85);
      sfxSystem.playApplause(0.95);
    }
  };

  dojoRaidEvent.onStoryLineShown = (speaker, text) => {
    if (speaker === 'narrator') {
      voiceTtsSystem.playLine('narrator', getLocale(), text);
    } else {
      voiceTtsSystem.stop();
    }
  };

  dojoRaidEvent.onStoryEnd = () => {
    voiceTtsSystem.stop();
  };

  catwalkEvent.onCameraFlash = (fx, fz) => {
    if (isIndoors) return;
    const listener = rabbits[activeIndex].doll.root.position;
    const prox = vehicleAudioSystem.computeProximity(listener.x, listener.z, fx, fz, false);
    if (prox > 0.05) {
      sfxSystem.playCameraShutter(prox * 0.65);
    }
  };

  document.addEventListener(
    'click',
    (ev) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest(
          '.settings-btn, .lang-btn, .cam-mode-btn, .time-option-btn, .rabbit-pill, .modal-close-btn, .gift-item-btn, .shop-buy-btn, .backpack-tab-btn, .dialogue-next-btn, .dialogue-close-btn'
        )
      ) {
        sfxSystem.playUiClick();
      }
    },
    { passive: true }
  );
  const settingsActionPadLabelEl = document.getElementById('settings-action-pad-label') as HTMLElement;
  const actionPadResetBtn = document.getElementById('action-pad-reset-btn') as HTMLButtonElement;
  const actionPadVisibleBtn = document.getElementById('action-pad-visible-btn') as HTMLButtonElement;
  const actionPadSlotListEl = document.getElementById('action-pad-slot-list') as HTMLElement;
  const settingsActionPadHintEl = document.getElementById('settings-action-pad-hint') as HTMLElement;
  const settingsResetAllLabelEl = document.getElementById('settings-reset-all-label') as HTMLElement;
  const settingsResetAllBtn = document.getElementById('settings-reset-all-btn') as HTMLButtonElement;
  const settingsResetConfirmEl = document.getElementById('settings-reset-confirm') as HTMLElement;
  const settingsResetConfirmTextEl = document.getElementById('settings-reset-confirm-text') as HTMLElement;
  const settingsResetConfirmBtn = document.getElementById('settings-reset-confirm-btn') as HTMLButtonElement;
  const settingsResetCancelBtn = document.getElementById('settings-reset-cancel-btn') as HTMLButtonElement;
  const settingsResetAllHintEl = document.getElementById('settings-reset-all-hint') as HTMLElement;
  const actionSlotLabelEls: Record<ActionPadSlotId, HTMLElement> = {
    main: document.getElementById('action-slot-label-main') as HTMLElement,
    toe1: document.getElementById('action-slot-label-toe1') as HTMLElement,
    toe2: document.getElementById('action-slot-label-toe2') as HTMLElement,
    toe3: document.getElementById('action-slot-label-toe3') as HTMLElement,
  };
  const actionSlotSelects: Record<ActionPadSlotId, HTMLSelectElement> = {
    main: document.getElementById('action-slot-main') as HTMLSelectElement,
    toe1: document.getElementById('action-slot-toe1') as HTMLSelectElement,
    toe2: document.getElementById('action-slot-toe2') as HTMLSelectElement,
    toe3: document.getElementById('action-slot-toe3') as HTMLSelectElement,
  };
  const bbqPromptEl = document.getElementById('bbq-prompt') as HTMLElement;
  const bbqToggleBtn = document.getElementById('bbq-toggle-btn') as HTMLButtonElement;
  const bbqEatBtn = document.getElementById('bbq-eat-btn') as HTMLButtonElement;
  const bbqSwapBtn = document.getElementById('bbq-swap-btn') as HTMLButtonElement;
  const bbqStatusEl = document.getElementById('bbq-status') as HTMLElement;
  const mulledWinePromptEl = document.getElementById('mulled-wine-prompt') as HTMLElement;
  const mulledWineToggleBtn = document.getElementById('mulled-wine-toggle-btn') as HTMLButtonElement;
  const mulledWineInviteBtn = document.getElementById('mulled-wine-invite-btn') as HTMLButtonElement;
  const mulledWineStatusEl = document.getElementById('mulled-wine-status') as HTMLElement;
  const clothingStallPromptEl = document.getElementById('clothing-stall-prompt') as HTMLElement;
  const nightMarketPromptEl = document.getElementById('night-market-prompt') as HTMLElement;
  const nightMarketActionBtn = document.getElementById('night-market-action-btn') as HTMLButtonElement;
  const clothingStallBuyBtn = document.getElementById('clothing-stall-buy-btn') as HTMLButtonElement;
  const clothingStallStatusEl = document.getElementById('clothing-stall-status') as HTMLElement;
  const pondPromptEl = document.getElementById('pond-prompt') as HTMLElement;
  const pondFishBtn = document.getElementById('pond-fish-btn') as HTMLButtonElement;
  const pondLeaveBtn = document.getElementById('pond-leave-btn') as HTMLButtonElement;
  const pondFeedBtn = document.getElementById('pond-feed-btn') as HTMLButtonElement;
  const pondStatusEl = document.getElementById('pond-status') as HTMLElement;
  const spinnerPromptEl = document.getElementById('spinner-prompt') as HTMLElement;
  const spinnerToggleBtn = document.getElementById('spinner-toggle-btn') as HTMLButtonElement;
  const spinnerSpinBtn = document.getElementById('spinner-spin-btn') as HTMLButtonElement;
  const spinnerInviteBtn = document.getElementById('spinner-invite-btn') as HTMLButtonElement;
  const spinnerStatusEl = document.getElementById('spinner-status') as HTMLElement;
  const swingPromptEl = document.getElementById('swing-prompt') as HTMLElement;
  const swingToggleBtn = document.getElementById('swing-toggle-btn') as HTMLButtonElement;
  const swingPushBtn = document.getElementById('swing-push-btn') as HTMLButtonElement;
  const swingInviteBtn = document.getElementById('swing-invite-btn') as HTMLButtonElement;
  const swingStatusEl = document.getElementById('swing-status') as HTMLElement;
  const seesawPromptEl = document.getElementById('seesaw-prompt') as HTMLElement;
  const seesawToggleBtn = document.getElementById('seesaw-toggle-btn') as HTMLButtonElement;
  const seesawPumpBtn = document.getElementById('seesaw-pump-btn') as HTMLButtonElement;
  const seesawInviteBtn = document.getElementById('seesaw-invite-btn') as HTMLButtonElement;
  const seesawStatusEl = document.getElementById('seesaw-status') as HTMLElement;
  const benchPromptEl = document.getElementById('bench-prompt') as HTMLElement;
  const benchToggleBtn = document.getElementById('bench-toggle-btn') as HTMLButtonElement;
  const benchInviteBtn = document.getElementById('bench-invite-btn') as HTMLButtonElement;
  const benchStatusEl = document.getElementById('bench-status') as HTMLElement;
  const auroraBedPromptEl = document.getElementById('aurora-bed-prompt') as HTMLElement;
  const auroraBedToggleBtn = document.getElementById('aurora-bed-toggle-btn') as HTMLButtonElement;
  const auroraBedStatusEl = document.getElementById('aurora-bed-status') as HTMLElement;
  const carPromptEl = document.getElementById('car-prompt') as HTMLElement;
  const carToggleBtn = document.getElementById('car-toggle-btn') as HTMLButtonElement;
  const carStatusEl = document.getElementById('car-status') as HTMLElement;
  const bikePromptEl = document.getElementById('bike-prompt') as HTMLElement;
  const bikeToggleBtn = document.getElementById('bike-toggle-btn') as HTMLButtonElement;
  const bikeStatusEl = document.getElementById('bike-status') as HTMLElement;
  const busPromptEl = document.getElementById('bus-prompt') as HTMLElement;
  const busToggleBtn = document.getElementById('bus-toggle-btn') as HTMLButtonElement;
  const busPassengerBtn = document.getElementById('bus-passenger-btn') as HTMLButtonElement;
  const busBoardBtn = document.getElementById('bus-board-btn') as HTMLButtonElement;
  const busStatusEl = document.getElementById('bus-status') as HTMLSpanElement;
  const ferrisPromptEl = document.getElementById('ferris-prompt') as HTMLElement;
  const ferrisToggleBtn = document.getElementById('ferris-toggle-btn') as HTMLButtonElement;
  const ferrisProposeBtn = document.getElementById('ferris-propose-btn') as HTMLButtonElement;
  const ferrisSpeedBtn = document.getElementById('ferris-speed-btn') as HTMLButtonElement;
  const ferrisBoardOneBtn = document.getElementById('ferris-board-one-btn') as HTMLButtonElement;
  const ferrisBoardPairBtn = document.getElementById('ferris-board-pair-btn') as HTMLButtonElement;
  const ferrisBoardAllBtn = document.getElementById('ferris-board-all-btn') as HTMLButtonElement;
  const ferrisUnloadBtn = document.getElementById('ferris-unload-btn') as HTMLButtonElement;
  const ferrisStatusEl = document.getElementById('ferris-status') as HTMLElement;
  const balloonPromptEl = document.getElementById('balloon-prompt') as HTMLElement;
  const balloonCinemaLetterboxEl = document.getElementById('balloon-cinema-letterbox') as HTMLElement;
  const balloonCinemaCaptionEl = document.getElementById('balloon-cinema-caption') as HTMLElement;
  const balloonAutoExitBtn = document.getElementById('balloon-auto-exit-btn') as HTMLButtonElement;
  const balloonCaptionTagEl = document.getElementById('balloon-caption-tag') as HTMLElement;
  const balloonCaptionTextEl = document.getElementById('balloon-caption-text') as HTMLElement;
  const balloonCinemaCloudsEl = document.getElementById('balloon-cinema-clouds') as HTMLElement;
  const balloonCloudLeftEl = document.getElementById('balloon-cloud-left') as HTMLElement;
  const balloonCloudLeftDotEl = document.getElementById('balloon-cloud-left-dot') as HTMLElement;
  const balloonCloudLeftNameEl = document.getElementById('balloon-cloud-left-name') as HTMLElement;
  const balloonCloudLeftTextEl = document.getElementById('balloon-cloud-left-text') as HTMLElement;
  const balloonCloudRightEl = document.getElementById('balloon-cloud-right') as HTMLElement;
  const balloonCloudRightDotEl = document.getElementById('balloon-cloud-right-dot') as HTMLElement;
  const balloonCloudRightNameEl = document.getElementById('balloon-cloud-right-name') as HTMLElement;
  const balloonCloudRightTextEl = document.getElementById('balloon-cloud-right-text') as HTMLElement;
  const balloonToggleBtn = document.getElementById('balloon-toggle-btn') as HTMLButtonElement;
  const balloonFlightBtn = document.getElementById('balloon-flight-btn') as HTMLButtonElement;
  const balloonBoardAllBtn = document.getElementById('balloon-board-all-btn') as HTMLButtonElement;
  const balloonCinemaBtn = document.getElementById('balloon-cinema-btn') as HTMLButtonElement;
  const balloonUnloadBtn = document.getElementById('balloon-unload-btn') as HTMLButtonElement;
  const balloonStatusEl = document.getElementById('balloon-status') as HTMLElement;
  const dojoRaidPromptEl = document.getElementById('dojo-raid-prompt') as HTMLElement;
  const dojoRaidBtn = document.getElementById('dojo-raid-btn') as HTMLButtonElement;
  const dojoRaidStatusEl = document.getElementById('dojo-raid-status') as HTMLElement;
  const bandShowPromptEl = document.getElementById('band-show-prompt') as HTMLElement;
  const bandShowBtn = document.getElementById('band-show-btn') as HTMLButtonElement;
  const bandShowStatusEl = document.getElementById('band-show-status') as HTMLElement;
  const cottagePromptEl = document.getElementById('cottage-prompt') as HTMLElement;
  const cottageActionBtn = document.getElementById('cottage-action-btn') as HTMLButtonElement;
  const cottageSecondaryBtn = document.getElementById('cottage-secondary-btn') as HTMLButtonElement | null;
  const cottageStatusEl = document.getElementById('cottage-status') as HTMLElement;
  const talkPromptEl = document.getElementById('talk-prompt') as HTMLElement;
  const talkActionBtn = document.getElementById('talk-action-btn') as HTMLButtonElement;
  const talkComplimentBtn = document.getElementById('talk-compliment-btn') as HTMLButtonElement;
  const talkBotherBtn = document.getElementById('talk-bother-btn') as HTMLButtonElement;
  const talkGiftBtn = document.getElementById('talk-gift-btn') as HTMLButtonElement;
  const talkSwitchBtn = document.getElementById('talk-switch-btn') as HTMLButtonElement;
  const photoPromptEl = document.getElementById('photo-prompt') as HTMLElement;
  const photoToggleBtn = document.getElementById('photo-toggle-btn') as HTMLButtonElement;
  const photoSnapBtn = document.getElementById('photo-snap-btn') as HTMLButtonElement;
  const photoInviteBtn = document.getElementById('photo-invite-btn') as HTMLButtonElement;
  const photoStatusEl = document.getElementById('photo-status') as HTMLElement;
  const appEl = document.getElementById('app') as HTMLElement;
  const cameraFlashEl = document.getElementById('camera-flash') as HTMLElement;
  const dizzyVignetteEl = document.getElementById('dizzy-vignette') as HTMLElement;
  const proposalCinematicEl = document.getElementById('proposal-cinematic') as HTMLElement;
  const cinemaStageTagEl = document.getElementById('cinema-stage-tag') as HTMLElement;
  const cinemaStageTitleEl = document.getElementById('cinema-stage-title') as HTMLElement;
  const cinemaDialogueCardEl = document.getElementById('cinema-dialogue-card') as HTMLElement;
  const cinemaSpeakerIconEl = document.getElementById('cinema-speaker-icon') as HTMLElement;
  const cinemaSpeakerNameEl = document.getElementById('cinema-speaker-name') as HTMLElement;
  const cinemaDialogueTextEl = document.getElementById('cinema-dialogue-text') as HTMLElement;
  const cinemaDialogueHintEl = document.getElementById('cinema-dialogue-hint') as HTMLElement;
  const cinemaSkipBtn = document.getElementById('cinema-skip-btn') as HTMLButtonElement;
  const polaroidModalEl = document.getElementById('polaroid-modal') as HTMLElement;
  const polaroidCardEl = polaroidModalEl.querySelector('.polaroid-card') as HTMLElement | null;
  const polaroidImgEl = document.getElementById('polaroid-img') as HTMLImageElement;
  const polaroidCaptionEl = document.getElementById('polaroid-caption') as HTMLElement;
  const polaroidDownloadBtn = document.getElementById('polaroid-download-btn') as HTMLButtonElement;
  const polaroidCloseBtn = document.getElementById('polaroid-close-btn') as HTMLButtonElement;
  let lastPhotoDownloadName = 'rabbit-kingdom-wedding-photo.png';
  const hudTopEl = document.querySelector('.hud-top') as HTMLElement | null;
  const hudControlsEl = document.getElementById('hud-controls') as HTMLElement | null;
  const promptStackEl = document.getElementById('prompt-stack') as HTMLElement | null;
  const mobileControlsEl = document.getElementById('mobile-controls') as HTMLElement | null;
  const mobileJoyEl = document.getElementById('mobile-joystick') as HTMLElement | null;
  const mobileActionPadEl = document.getElementById('paw-action-pad') as HTMLElement | null;

  function syncHudLayoutMetrics(): void {
    const rootStyle = document.documentElement.style;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const hudTopVisible =
      hudTopEl !== null && getComputedStyle(hudTopEl).display !== 'none';
    const hudTopBottom =
      hudTopVisible && hudTopEl
        ? Math.ceil(hudTopEl.getBoundingClientRect().bottom)
        : 0;
    rootStyle.setProperty('--hud-top-bottom', `${hudTopBottom}px`);

    let hudControlsTopOffset = 0;
    if (hudControlsEl && getComputedStyle(hudControlsEl).display !== 'none') {
      const rect = hudControlsEl.getBoundingClientRect();
      if (rect.height > 0) {
        hudControlsTopOffset = Math.max(0, Math.ceil(vh - rect.top));
      }
    }
    rootStyle.setProperty('--hud-controls-top-offset', `${hudControlsTopOffset}px`);

    let mobileH = 0;
    let mobileLeftW = 0;
    let mobileRightW = 0;
    const mobileVisible =
      mobileControlsEl !== null &&
      getComputedStyle(mobileControlsEl).display !== 'none' &&
      mobileControlsEl.getBoundingClientRect().height > 0;
    let joyVisible = false;
    if (mobileVisible && mobileControlsEl) {
      mobileH = Math.ceil(mobileControlsEl.getBoundingClientRect().height);
      if (mobileJoyEl && getComputedStyle(mobileJoyEl).display !== 'none') {
        joyVisible = true;
        mobileLeftW = Math.max(0, Math.ceil(mobileJoyEl.getBoundingClientRect().right));
      }
      if (mobileActionPadEl && getComputedStyle(mobileActionPadEl).display !== 'none') {
        mobileRightW = Math.max(0, Math.ceil(vw - mobileActionPadEl.getBoundingClientRect().left));
      }
    }
    rootStyle.setProperty('--mobile-controls-h', `${mobileH}px`);
    rootStyle.setProperty('--mobile-left-w', `${mobileLeftW}px`);
    rootStyle.setProperty('--mobile-right-w', `${mobileRightW}px`);

    if (promptStackEl) {
      const middleWidth = vw - mobileLeftW - mobileRightW;
      promptStackEl.classList.toggle('prompts-above', joyVisible && middleWidth < 190);
    }
  }

  if (typeof ResizeObserver !== 'undefined') {
    const hudResizeObserver = new ResizeObserver(syncHudLayoutMetrics);
    if (hudTopEl) hudResizeObserver.observe(hudTopEl);
    if (hudControlsEl) hudResizeObserver.observe(hudControlsEl);
    if (mobileControlsEl) hudResizeObserver.observe(mobileControlsEl);
    if (mobileActionPadEl) hudResizeObserver.observe(mobileActionPadEl);
  }
  window.addEventListener('resize', syncHudLayoutMetrics, { passive: true });
  window.visualViewport?.addEventListener('resize', syncHudLayoutMetrics, { passive: true });
  syncHudLayoutMetrics();

  let nearTalkRabbit: RabbitActor | null = null;
  let nearTalkFounder = false;
  let nearTalkLeung = false;
  let nearTalkLeungDialogue = false;
  let playerChatKickTimer = 0;

  // --- Wedding Group Photo Mode (與結B婚B合照) ---
  const brideActor = rabbits.find((r) => r.doll.config.id === 'bride') ?? null;
  const groomActor = rabbits.find((r) => r.doll.config.id === 'groom') ?? null;
  let isWeddingPhotoActive = false;
  let nearWeddingPhoto = false;
  let photoStageCenter = new THREE.Vector3(19.1, 0, 0);
  let photoStageYaw = -Math.PI / 2;
  let photoSideSign = 1;
  const photoParticipants: RabbitActor[] = [];
  let lastPhotoDataUrl = '';
  let flashClearTimeout: number | null = null;

  function isPolaroidOpen(): boolean {
    return !polaroidModalEl.classList.contains('hidden');
  }

  function isSettingsOpen(): boolean {
    return !settingsModalEl.classList.contains('hidden');
  }

  function openPolaroidModal(
    dataUrl: string,
    caption: string,
    closeLabel: string,
    downloadName: string
  ): void {
    lastPhotoDataUrl = dataUrl;
    lastPhotoDownloadName = downloadName;
    polaroidImgEl.src = dataUrl;
    polaroidCaptionEl.textContent = caption;
    polaroidCloseBtn.textContent = closeLabel;
    if (polaroidCardEl) {
      polaroidCardEl.classList.remove('just-snapped');
      void polaroidCardEl.offsetWidth;
      polaroidCardEl.classList.add('just-snapped');
    }
    polaroidModalEl.classList.remove('hidden');
  }

  function awardBalloonCouplePhotoItem(actor: RabbitActor): void {
    if (balloonCouplePhoto.photoAwarded) return;
    balloonCouplePhoto.photoAwarded = true;
    inventory.addItem(actor.doll.config.id, 'photo_balloon_couple', 1);
    backpackBtn.classList.remove('hud-btn-bag-pop');
    void backpackBtn.offsetWidth;
    backpackBtn.classList.add('hud-btn-bag-pop');
    window.setTimeout(() => {
      backpackBtn.classList.remove('hud-btn-bag-pop');
    }, 620);
  }

  function stowPolaroidToBackpack(onDone?: () => void): void {
    if (balloonCouplePhoto.polaroidAutoStowTimeout !== null) {
      window.clearTimeout(balloonCouplePhoto.polaroidAutoStowTimeout);
      balloonCouplePhoto.polaroidAutoStowTimeout = null;
    }
    if (!isPolaroidOpen()) {
      onDone?.();
      return;
    }
    if (polaroidCardEl) {
      const cardRect = polaroidCardEl.getBoundingClientRect();
      const bagRect = backpackBtn.getBoundingClientRect();
      const targetX = bagRect.width > 0 ? bagRect.left + bagRect.width * 0.5 : window.innerWidth - 52;
      const targetY = bagRect.height > 0 ? bagRect.top + bagRect.height * 0.5 : window.innerHeight - 52;
      const dx = targetX - (cardRect.left + cardRect.width * 0.5);
      const dy = targetY - (cardRect.top + cardRect.height * 0.5);
      polaroidCardEl.style.setProperty('--stow-x', `${dx.toFixed(1)}px`);
      polaroidCardEl.style.setProperty('--stow-y', `${dy.toFixed(1)}px`);
      polaroidCardEl.classList.remove('just-snapped', 'stowing-to-bag');
      void polaroidCardEl.offsetWidth;
      polaroidModalEl.classList.add('stowing');
      polaroidCardEl.classList.add('stowing-to-bag');
    }
    if (balloonCouplePhoto.polaroidStowFinishTimeout !== null) {
      window.clearTimeout(balloonCouplePhoto.polaroidStowFinishTimeout);
    }
    balloonCouplePhoto.polaroidStowFinishTimeout = window.setTimeout(() => {
      balloonCouplePhoto.polaroidStowFinishTimeout = null;
      closePolaroidModal();
      onDone?.();
    }, 620);
  }

  function closePolaroidModal(): void {
    if (balloonCouplePhoto.polaroidAutoStowTimeout !== null) {
      window.clearTimeout(balloonCouplePhoto.polaroidAutoStowTimeout);
      balloonCouplePhoto.polaroidAutoStowTimeout = null;
    }
    if (balloonCouplePhoto.polaroidStowFinishTimeout !== null) {
      window.clearTimeout(balloonCouplePhoto.polaroidStowFinishTimeout);
      balloonCouplePhoto.polaroidStowFinishTimeout = null;
    }
    polaroidModalEl.classList.remove('stowing');
    polaroidModalEl.classList.add('hidden');
    if (polaroidCardEl) {
      polaroidCardEl.classList.remove('just-snapped', 'stowing-to-bag');
    }
    if (balloonCouplePhoto.stage === 'viewing' && balloonCouplePhoto.actor) {
      awardBalloonCouplePhotoItem(balloonCouplePhoto.actor);
    }
  }

  function computePhotoSlotPosition(slotKind: 'bride' | 'groom' | number): THREE.Vector3 {
    const fwdX = Math.sin(photoStageYaw);
    const fwdZ = Math.cos(photoStageYaw);
    const rightX = Math.cos(photoStageYaw);
    const rightZ = -Math.sin(photoStageYaw);

    let lateral = 0;
    let depth = 0;

    if (slotKind === 'bride') {
      lateral = -0.54;
      depth = 0;
    } else if (slotKind === 'groom') {
      lateral = 0.54;
      depth = 0;
    } else if (slotKind < 6) {
      // Front row flanking 婚B & 結B in a gentle welcoming arc
      const pairIdx = Math.floor(slotKind / 2); // 0, 1, 2
      const side = (slotKind % 2 === 0 ? 1 : -1) * photoSideSign;
      lateral = side * (1.58 + pairIdx * 1.02);
      depth = 0.14 + pairIdx * 0.26;
    } else {
      // Back row slightly behind the couple & front row so every bunny is visible
      const backIdx = slotKind - 6;
      const backLaterals = [0, 1.08, -1.08, 2.16, -2.16, 3.24, -3.24, 4.32, -4.32, 5.35, -5.35];
      lateral = (backLaterals[backIdx] ?? ((backIdx % 2 === 0 ? 1 : -1) * 5.8)) * photoSideSign;
      depth = -1.18 + Math.min(0.65, Math.abs(lateral) * 0.12);
    }

    const x = photoStageCenter.x + rightX * lateral + fwdX * depth;
    const z = photoStageCenter.z + rightZ * lateral + fwdZ * depth;
    const pos = new THREE.Vector3(x, getTerrainHeight(x, z), z);
    resolveCircleCollisions(pos, 0.42, village.colliders);
    pos.y = getTerrainHeight(pos.x, pos.z);
    return pos;
  }

  function getMaxInvitableBunnies(): number {
    return rabbits.length;
  }

  function pickPhotoPoseLine(actor: RabbitActor): string {
    const tr = t();
    const lines = tr.photo.rabbitPoseLines[actor.doll.config.id] ?? tr.photo.poseLines;
    return lines[Math.floor(Math.random() * lines.length)];
  }

  function updatePhotoHudText(): void {
    const tr = t();
    photoToggleBtn.textContent = isWeddingPhotoActive
      ? tr.photo.exitPrompt
      : tr.photo.enterPrompt;
    photoSnapBtn.textContent = tr.photo.snapBtn;
    photoSnapBtn.classList.toggle('hidden', !isWeddingPhotoActive);
    photoInviteBtn.classList.toggle('hidden', !isWeddingPhotoActive);
    polaroidCaptionEl.textContent = tr.photo.polaroidCaption;
    polaroidDownloadBtn.textContent = tr.photo.downloadBtn;
    polaroidCloseBtn.textContent = tr.photo.closeBtn;

    if (!isWeddingPhotoActive) {
      photoStatusEl.textContent = '';
      photoInviteBtn.disabled = false;
      return;
    }

    const total = getMaxInvitableBunnies();
    const joined = photoParticipants.length;
    if (joined >= total) {
      photoInviteBtn.textContent = tr.photo.allJoined;
      photoInviteBtn.disabled = true;
    } else {
      photoInviteBtn.textContent = `${tr.photo.inviteBtn} (${joined}/${total})`;
      photoInviteBtn.disabled = false;
    }
    photoStatusEl.textContent = tr.photo.posingHint;
  }

  function detachNpcForPhoto(actor: RabbitActor): void {
    boats.release(actor);
    picnicGathering.releaseActor(actor);
    if (boatReturn.isActiveFor(actor)) {
      boatReturn.cancel(actor);
    }
    if (lampRepair.isActiveFor(actor)) {
      lampRepair.cancel(actor);
    }
    if (balloonFireworks.isActiveFor(actor)) {
      balloonFireworks.cancel(actor);
    }
    if (bbqReplace.isActiveFor(actor)) {
      bbqReplace.cancel(actor);
    }
    if (stallEvent.isActiveFor(actor)) {
      stallEvent.releaseActor(actor);
    }
    if (catwalkEvent.isActiveFor(actor)) {
      catwalkEvent.releaseActor(actor);
    }
    if (founderPatrolEvent.isActiveFor(actor)) {
      founderPatrolEvent.releaseActor(actor);
    }
    if (chiefLecture.isActiveFor(actor)) {
      chiefLecture.cancel(isIndoors);
    }
    if (actor.vehicleTransition) {
      actor.vehicleTransition = null;
    }
    if (npcDriver === actor) {
      ejectNpcDriver(true);
    }
    if (npcBiker === actor) {
      ejectNpcBiker(true);
    }
    if (npcBusDriver === actor) {
      ejectNpcBusTour(true);
    }
    const pIdx = busPassengerSeats.indexOf(actor);
    if (pIdx >= 0) {
      busPassengerSeats[pIdx] = null;
      actor.isOnBus = false;
      startDismount(actor, 'bus', 'passenger', pIdx, false, true);
    }
    detachNpcFromFerrisWheel(actor, true);
    cancelNpcPlazaBench(actor);
    indoorOccupancy.exitIndoorToOutdoor(actor, isIndoors, village.colliders);
  }

  function enterWeddingPhoto(): void {
    if (isWeddingPhotoActive || !brideActor || !groomActor) return;
    const player = rabbits[activeIndex];
    if (
      dialogueBox.isOpen() ||
      isIndoors ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isRoasting ||
      isFishing ||
      isPlayerOnFerrisWheel() ||
      isPlayerOnHotAirBalloon() ||
      isPlayerInProposalGroundWait() ||
      playerSlidePhase !== 'none' ||
      playerPlazaBenchSeatIndex >= 0 ||
      player.vehicleTransition
    ) {
      return;
    }

    // Bring bride & groom off any vehicle so the newlyweds can pose together!
    if (brideActor !== player) detachNpcForPhoto(brideActor);
    if (groomActor !== player) detachNpcForPhoto(groomActor);

    const bPos = brideActor.doll.root.position;
    const gPos = groomActor.doll.root.position;
    const pPos = player.doll.root.position;
    const chapelAnchor = new THREE.Vector3(19.1, 0, 0.0);

    const distBrideChapel = Math.hypot(bPos.x - chapelAnchor.x, bPos.z - chapelAnchor.z);
    const distGroomChapel = Math.hypot(gPos.x - chapelAnchor.x, gPos.z - chapelAnchor.z);

    if (Math.min(distBrideChapel, distGroomChapel) < 10.5) {
      // Pose right in front of the Wedding Chapel & forward floral arch!
      photoStageCenter.set(19.1, getTerrainHeight(19.1, 0), 0.0);
      photoStageYaw = -Math.PI / 2;
    } else {
      // Pose right where the newlyweds are currently hanging out, facing toward the camera!
      const anchor =
        bPos.distanceTo(gPos) < 6.5
          ? new THREE.Vector3().addVectors(bPos, gPos).multiplyScalar(0.5)
          : player === brideActor
            ? gPos.clone()
            : player === groomActor
              ? bPos.clone()
              : pPos.distanceTo(bPos) <= pPos.distanceTo(gPos)
                ? bPos.clone()
                : gPos.clone();
      anchor.y = getTerrainHeight(anchor.x, anchor.z);
      photoStageCenter.copy(anchor);
      const toCamX = camera.position.x - anchor.x;
      const toCamZ = camera.position.z - anchor.z;
      photoStageYaw = Math.hypot(toCamX, toCamZ) > 0.2 ? Math.atan2(toCamX, toCamZ) : 0;
    }

    // Choose which side of the couple the player stands on based on their current side
    const rightX = Math.cos(photoStageYaw);
    const rightZ = -Math.sin(photoStageYaw);
    const relRight = (pPos.x - photoStageCenter.x) * rightX + (pPos.z - photoStageCenter.z) * rightZ;
    photoSideSign = relRight >= 0 ? 1 : -1;

    isWeddingPhotoActive = true;
    photoParticipants.length = 0;

    // Position 婚B & 結B side-by-side at center
    prepareRabbitForPhoto(brideActor, computePhotoSlotPosition('bride'), photoStageYaw);
    prepareRabbitForPhoto(groomActor, computePhotoSlotPosition('groom'), photoStageYaw);
    photoParticipants.push(brideActor, groomActor);

    // Position the player right beside them (if player isn't bride or groom)
    if (player !== brideActor && player !== groomActor) {
      prepareRabbitForPhoto(player, computePhotoSlotPosition(0), photoStageYaw);
      photoParticipants.push(player);
    }
    player.doll.setSelected(false);

    // Place the 3D vintage tripod camera directly in front of the group!
    const fwdX = Math.sin(photoStageYaw);
    const fwdZ = Math.cos(photoStageYaw);
    const camX = photoStageCenter.x + fwdX * 4.4;
    const camZ = photoStageCenter.z + fwdZ * 4.4;
    weddingCamera.showAt(camX, camZ, photoStageYaw + Math.PI);

    // Frame the viewport slightly behind/beside the tripod camera so both bunnies and camera are in view!
    followCamera.yaw = photoStageYaw + 0.26 * photoSideSign;
    followCamera.pitch = 0.24;
    followCamera.distance = 7.6;

    // Cheerful exclusive funny wedding photo greetings from the newlyweds & player!
    brideActor.dialogueCloud.showTemporaryLine(pickPhotoPoseLine(brideActor), 4.2);
    groomActor.dialogueCloud.showTemporaryLine(pickPhotoPoseLine(groomActor), 4.6);
    if (player !== brideActor && player !== groomActor) {
      player.dialogueCloud.showTemporaryLine(pickPhotoPoseLine(player), 4.4);
    }

    updatePhotoHudText();
  }

  function exitWeddingPhoto(): void {
    if (!isWeddingPhotoActive) return;
    isWeddingPhotoActive = false;
    closePolaroidModal();
    weddingCamera.hide();

    for (const r of photoParticipants) {
      releaseRabbitFromPhoto(r);
    }
    photoParticipants.length = 0;

    const player = rabbits[activeIndex];
    if (
      player &&
      !isDriving &&
      !isBiking &&
      playerBusRole === 'none' &&
      !isSleeping &&
      !isRunningTreadmill
    ) {
      player.doll.setSelected(true);
    }
    updatePhotoHudText();
  }

  function inviteMoreBunniesToPhoto(): void {
    if (!isWeddingPhotoActive) return;
    const candidates = rabbits
      .filter((r) => !photoParticipants.includes(r))
      .sort(
        (a, b) =>
          a.doll.root.position.distanceTo(photoStageCenter) -
          b.doll.root.position.distanceTo(photoStageCenter)
      );

    if (candidates.length === 0) {
      updatePhotoHudText();
      return;
    }

    const batchSize = 3;
    let invited = 0;
    for (const r of candidates) {
      if (invited >= batchSize) break;
      detachNpcForPhoto(r);
      const sideSlotIndex = photoParticipants.length - 2; // slots 0, 1, 2... after bride & groom
      const slotPos = computePhotoSlotPosition(sideSlotIndex);
      prepareRabbitForPhoto(r, slotPos, photoStageYaw);
      photoParticipants.push(r);
      r.dialogueCloud.showTemporaryLine(pickPhotoPoseLine(r), 4.2);
      invited++;
    }

    // Pull the camera slightly back as the group grows so everyone stays nicely framed!
    if (photoParticipants.length >= 6) {
      followCamera.distance = Math.max(followCamera.distance, 8.8);
    }
    if (photoParticipants.length >= 10) {
      followCamera.distance = Math.max(followCamera.distance, 10.4);
    }

    updatePhotoHudText();
  }

  function triggerScreenCameraFlash(holdMs = 160): void {
    cameraFlashEl.classList.remove('active');
    void cameraFlashEl.offsetWidth;
    cameraFlashEl.classList.add('active');
    if (flashClearTimeout !== null) {
      window.clearTimeout(flashClearTimeout);
    }
    flashClearTimeout = window.setTimeout(() => {
      cameraFlashEl.classList.remove('active');
      flashClearTimeout = null;
    }, holdMs);
  }

  /**
   * Renders a single flash-lit camera frame (with an on-camera 3D speedlight right at the lens
   * plus a crisp photographic flash bloom on the output image) so the Polaroid photo itself
   * visibly has camera flash lighting!
   */
  function captureFlashPhotoDataUrl(flashIntensity = 6): string {
    photoCaptureFlashLight.position.set(
      camera.position.x,
      camera.position.y + 0.22,
      camera.position.z
    );
    photoCaptureFlashLight.intensity = flashIntensity;
    const prevExposure = renderer.toneMappingExposure;
    renderer.toneMappingExposure = prevExposure * 1.03;
    try {
      renderer.render(scene, camera);
      const w = canvas.width;
      const h = canvas.height;
      const outCanvas = document.createElement('canvas');
      outCanvas.width = w;
      outCanvas.height = h;
      const ctx = outCanvas.getContext('2d');
      if (!ctx) {
        return canvas.toDataURL('image/png');
      }
      ctx.drawImage(canvas, 0, 0);

      // Soft camera flash highlight bloom (subtle warm-white fill from the lens + gentle edge falloff)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const flashGlow = ctx.createRadialGradient(
        w * 0.5,
        h * 0.42,
        w * 0.04,
        w * 0.5,
        h * 0.44,
        Math.max(w, h) * 0.62
      );
      flashGlow.addColorStop(0, 'rgba(255, 253, 242, 0.09)');
      flashGlow.addColorStop(0.45, 'rgba(255, 249, 230, 0.04)');
      flashGlow.addColorStop(1, 'rgba(255, 245, 220, 0)');
      ctx.fillStyle = flashGlow;
      ctx.fillRect(0, 0, w, h);

      // Subtle corner speedlight glint flare
      const glint = ctx.createRadialGradient(
        w * 0.78,
        h * 0.16,
        0,
        w * 0.78,
        h * 0.16,
        Math.max(w, h) * 0.26
      );
      glint.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      glint.addColorStop(0.35, 'rgba(255, 250, 232, 0.04)');
      glint.addColorStop(1, 'rgba(255, 250, 232, 0)');
      ctx.fillStyle = glint;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      return outCanvas.toDataURL('image/png');
    } finally {
      photoCaptureFlashLight.intensity = 0;
      renderer.toneMappingExposure = prevExposure;
    }
  }

  function snapWeddingPhoto(): void {
    if (!isWeddingPhotoActive || isPolaroidOpen()) return;
    weddingCamera.triggerFlash();
    sfxSystem.playCameraShutter(1.0);
    sfxSystem.playApplause(0.75);

    // Bright screen flash effect
    triggerScreenCameraFlash(150);

    // Celebratory little hops for photo participants
    photoParticipants.forEach((r, idx) => {
      if (r.isGrounded && r.photoPoseArrived) {
        r.verticalVelocity = 3.2 + (idx % 3) * 0.45;
        r.isGrounded = false;
      }
    });

    // Silence all dialogue clouds and make every rabbit smile happily for the photo!
    for (const r of rabbits) {
      r.dialogueCloud.hideImmediately(5.0);
      r.doll.snapExpression('happy', 5.0);
    }

    // Hide the 3D tripod camera only for the captured photo frame, keeping it visible in the live world
    const prevCameraVisible = weddingCamera.root.visible;
    weddingCamera.root.visible = false;
    try {
      const trPhoto = t().photo;
      openPolaroidModal(
        captureFlashPhotoDataUrl(7),
        trPhoto.polaroidCaption,
        trPhoto.closeBtn,
        'rabbit-kingdom-wedding-photo.png'
      );
    } catch {
      // Ignore canvas export errors if any
    } finally {
      weddingCamera.root.visible = prevCameraVisible;
    }
  }

  function toggleWeddingPhoto(): void {
    if (isWeddingPhotoActive) {
      exitWeddingPhoto();
    } else if (nearWeddingPhoto) {
      enterWeddingPhoto();
    }
  }

  photoToggleBtn.addEventListener('click', toggleWeddingPhoto);
  photoSnapBtn.addEventListener('click', snapWeddingPhoto);
  photoInviteBtn.addEventListener('click', inviteMoreBunniesToPhoto);
  polaroidCloseBtn.addEventListener('click', closePolaroidModal);
  polaroidModalEl.addEventListener('click', (e) => {
    if (e.target === polaroidModalEl) {
      closePolaroidModal();
    }
  });
  polaroidDownloadBtn.addEventListener('click', () => {
    if (!lastPhotoDataUrl) return;
    const a = document.createElement('a');
    a.href = lastPhotoDataUrl;
    a.download = lastPhotoDownloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });

  const dialogueLog = new DialogueLog();
  const cloudWorldPos = new THREE.Vector3();
  const cloudNdc = new THREE.Vector3();

  function logRabbitSpeech(actor: RabbitActor, text: string, kind: DialogueLogKind): void {
    const cfg = actor.doll.config;
    dialogueLog.addEntry({
      rabbitId: cfg.id,
      fallbackName: cfg.name,
      furColor: cfg.furColor,
      shirtColor: cfg.shirtColor,
      text,
      kind,
    });
  }

  function tryPlayCloudTts(actor: RabbitActor, text: string): void {
    if (dialogueBox.isOpen()) return;
    const player = rabbits[activeIndex];
    const dist = isIndoors
      ? 0
      : actor.doll.root.position.distanceTo(player.doll.root.position);
    voiceTtsSystem.playCloudLine(actor.doll.config.id, getLocale(), text, dist);
  }

  function recordVisibleDialogueClouds(): void {
    for (let i = 0; i < rabbits.length; i++) {
      const actor = rabbits[i];
      if (!actor.doll.root.visible) continue;
      if (!actor.dialogueCloud.isVisiblyShowing()) continue;
      actor.dialogueCloud.sprite.getWorldPosition(cloudWorldPos);
      if (cloudWorldPos.distanceToSquared(camera.position) > 45 * 45) continue;
      cloudNdc.copy(cloudWorldPos).project(camera);
      if (
        cloudNdc.x >= -1.02 &&
        cloudNdc.x <= 1.02 &&
        cloudNdc.y >= -1.02 &&
        cloudNdc.y <= 1.02 &&
        cloudNdc.z >= -1 &&
        cloudNdc.z <= 1
      ) {
        const line = actor.dialogueCloud.consumeUnloggedLine();
        if (line) {
          logRabbitSpeech(actor, line, 'cloud');
          tryPlayCloudTts(actor, line);
        }
      }
    }
    if (dojoRaidEvent.isActive()) {
      for (const dog of dojoRaidEvent.getDogDialogueClouds()) {
        if (!dog.visible || !dog.cloud.isVisiblyShowing()) continue;
        const line = dog.cloud.consumeUnloggedLine();
        if (line) {
          dialogueLog.addEntry({
            rabbitId: dog.id,
            fallbackName: dog.name,
            furColor: dog.furColor,
            shirtColor: dog.shirtColor,
            text: line,
            kind: 'cloud',
          });
        }
      }
    }
    if (founderPatrolEvent.isActive()) {
      const founderCloud = founderPatrolEvent.getFounderDialogueCloud();
      if (founderCloud.visible && founderCloud.cloud.isVisiblyShowing()) {
        const line = founderCloud.cloud.consumeUnloggedLine();
        if (line) {
          dialogueLog.addEntry({
            rabbitId: founderCloud.id,
            fallbackName: founderCloud.name,
            furColor: founderCloud.furColor,
            shirtColor: founderCloud.shirtColor,
            text: line,
            kind: 'cloud',
          });
        }
      }
    }
    if (!isIndoors) {
      for (const coupleCloud of balloonCouple.getDialogueClouds()) {
        if (coupleCloud.visible && coupleCloud.cloud.isVisiblyShowing()) {
          const line = coupleCloud.cloud.consumeUnloggedLine();
          if (line) {
            dialogueLog.addEntry({
              rabbitId: coupleCloud.id,
              fallbackName: coupleCloud.name,
              furColor: coupleCloud.furColor,
              shirtColor: coupleCloud.shirtColor,
              text: line,
              kind: 'cloud',
            });
          }
        }
      }
      for (const pianoCloud of village.getAuroraDialogueClouds()) {
        if (!pianoCloud.visible || !pianoCloud.cloud.isVisiblyShowing()) continue;
        pianoCloud.cloud.sprite.getWorldPosition(cloudWorldPos);
        if (cloudWorldPos.distanceToSquared(camera.position) > 45 * 45) continue;
        const line = pianoCloud.cloud.consumeUnloggedLine();
        if (line) {
          dialogueLog.addEntry({
            rabbitId: pianoCloud.id,
            fallbackName: pianoCloud.name,
            furColor: pianoCloud.furColor,
            shirtColor: pianoCloud.shirtColor,
            text: line,
            kind: 'cloud',
          });
        }
      }
    }
    if (isIndoors && founderIndoor.isPlayerInSameRoom()) {
      const indoorFounderCloud = founderIndoor.getFounderDialogueCloud();
      if (indoorFounderCloud.visible && indoorFounderCloud.cloud.isVisiblyShowing()) {
        const line = indoorFounderCloud.cloud.consumeUnloggedLine();
        if (line) {
          dialogueLog.addEntry({
            rabbitId: indoorFounderCloud.id,
            fallbackName: indoorFounderCloud.name,
            furColor: indoorFounderCloud.furColor,
            shirtColor: indoorFounderCloud.shirtColor,
            text: line,
            kind: 'cloud',
          });
        }
      }
      const pest = founderIndoor.getActivePestActor();
      if (pest && pest.doll.root.visible && pest.dialogueCloud.isVisiblyShowing()) {
        const line = pest.dialogueCloud.consumeUnloggedLine();
        if (line) {
          logRabbitSpeech(pest, line, 'cloud');
          tryPlayCloudTts(pest, line);
        }
      }
      for (const comp of founderIndoor.getExtraKitchenCompanionActors()) {
        if (comp.doll.root.visible && comp.dialogueCloud.isVisiblyShowing()) {
          const line = comp.dialogueCloud.consumeUnloggedLine();
          if (line) {
            logRabbitSpeech(comp, line, 'cloud');
            tryPlayCloudTts(comp, line);
          }
        }
      }
    }
    if (
      isIndoors &&
      (currentIndoorKind === 'lobby256' ||
        currentIndoorKind === 'floor10' ||
        currentIndoorKind === 'floor9' ||
        currentIndoorKind === 'floor8' ||
        currentIndoorKind === 'floor7' ||
        currentIndoorKind === 'floor6' ||
        currentIndoorKind === 'floor5' ||
        currentIndoorKind === 'floor4' ||
        currentIndoorKind === 'floor3')
    ) {
      const indoorClouds =
        currentIndoorKind === 'lobby256'
          ? lobby256Interior.getDialogueClouds()
          : currentIndoorKind === 'floor10'
            ? floor10Interior.getDialogueClouds()
            : currentIndoorKind === 'floor9'
              ? floor9Interior.getDialogueClouds()
              : currentIndoorKind === 'floor8'
                ? floor8Interior.getDialogueClouds()
                : currentIndoorKind === 'floor7'
                  ? floor7Interior.getDialogueClouds()
                  : currentIndoorKind === 'floor6'
                    ? floor6Interior.getDialogueClouds()
                    : currentIndoorKind === 'floor5'
                      ? floor5Interior.getDialogueClouds()
                      : currentIndoorKind === 'floor4'
                        ? floor4Interior.getDialogueClouds()
                        : floor3Interior.getDialogueClouds();
      for (const entry of indoorClouds) {
        if (!entry.visible || !entry.cloud.isVisiblyShowing()) continue;
        const line = entry.cloud.consumeUnloggedLine();
        if (line) {
          dialogueLog.addEntry({
            rabbitId: entry.id,
            fallbackName: entry.name,
            furColor: entry.furColor,
            shirtColor: entry.shirtColor,
            text: line,
            kind: 'cloud',
          });
        }
      }
    }
    if (
      isIndoors &&
      currentIndoorKind === 'rabbitHome' &&
      currentRabbitHomeRoom?.getDialogueClouds
    ) {
      for (const entry of currentRabbitHomeRoom.getDialogueClouds()) {
        if (!entry.visible || !entry.cloud.isVisiblyShowing()) continue;
        const line = entry.cloud.consumeUnloggedLine();
        if (line) {
          dialogueLog.addEntry({
            rabbitId: entry.id,
            fallbackName: entry.name,
            furColor: entry.furColor,
            shirtColor: entry.shirtColor,
            text: line,
            kind: 'cloud',
          });
        }
      }
    }
    if (isIndoors && currentCottageIsBathroom) {
      const bather = bathroomShower.getActiveBather();
      if (bather && bather.doll.root.visible && bather.dialogueCloud.isVisiblyShowing()) {
        const line = bather.dialogueCloud.consumeUnloggedLine();
        if (line) {
          logRabbitSpeech(bather, line, 'cloud');
        }
      }
    }
    if (isIndoors && currentCottageIsKitchen) {
      const walkoutActor = bathroomShower.getKitchenWalkoutActor();
      if (
        walkoutActor &&
        walkoutActor.doll.root.visible &&
        walkoutActor.dialogueCloud.isVisiblyShowing()
      ) {
        const line = walkoutActor.dialogueCloud.consumeUnloggedLine();
        if (line) {
          logRabbitSpeech(walkoutActor, line, 'cloud');
        }
      }
    }
    if (isIndoors && currentIndoorKind === 'office' && chiefLecture.isPlayerInOfficeWithLecture()) {
      for (const a of [chiefLecture.chief, chiefLecture.sleepy]) {
        if (a && a.doll.root.visible && a.dialogueCloud.isVisiblyShowing()) {
          const line = a.dialogueCloud.consumeUnloggedLine();
          if (line) {
            logRabbitSpeech(a, line, 'cloud');
          }
        }
      }
    }
  }

  const dialogueBox = new DialogueBox({
    onNpcReact: (npc) => {
      if (!isIndoors && npc.isGrounded) {
        npc.verticalVelocity = 3.8;
        npc.isGrounded = false;
      }
    },
    onLineShown: (speaker, text) => {
      logRabbitSpeech(speaker, text, 'dialogue');
      voiceTtsSystem.playLine(speaker.doll.config.id, getLocale(), text);
    },
    onChoicePicked: (player, text) => {
      logRabbitSpeech(player, text, 'dialogue');
    },
    onClose: (npc, farewellCloud) => {
      voiceTtsSystem.stop();
      npc.talkingToPlayer = false;
      playerController.clearQueuedActions();
      if (isIndoors && currentIndoorKind === 'office') {
        chiefNpcLineTimer = 7.5;
      }
      if (farewellCloud) {
        npc.dialogueCloud.showTemporaryLine(farewellCloud, 4.2);
      }
    },
    onGiftRequested: (npc) => {
      startGiftingTo(npc);
    },
    onFounderReact: (kicked) => {
      if (isIndoors && founderIndoor.isPlayerInSameRoom()) {
        founderIndoor.reactToPlayerChat(kicked);
      } else {
        founderPatrolEvent.reactToPlayerChat(kicked);
      }
      if (kicked) {
        playerChatKickTimer = 0.45;
      }
    },
    onFounderLineShown: (text) => {
      dialogueLog.addEntry({
        rabbitId: 'founderWang',
        fallbackName: t().founderPatrol.founderName,
        furColor: '#f5c71a',
        shirtColor: '#22262e',
        text,
        kind: 'dialogue',
      });
    },
    onFounderClose: (farewellCloud) => {
      founderPatrolEvent.setTalkingToPlayer(false);
      founderIndoor.setTalkingToPlayer(false);
      playerChatKickTimer = 0;
      playerController.clearQueuedActions();
      if (farewellCloud) {
        if (isIndoors && founderIndoor.isPlayerInSameRoom()) {
          founderIndoor.founder.dialogueCloud.showTemporaryLine(farewellCloud, 4.2);
        } else if (founderPatrolEvent.isActive()) {
          founderPatrolEvent.founder.dialogueCloud.showTemporaryLine(farewellCloud, 4.2);
        }
      }
    },
    onFounderLeungReact: (reaction) => {
      const player = rabbits[activeIndex];
      balloonCouple.reactToLeungPlayerChat(reaction, player.doll.root.position);
    },
    onFounderLeungLineShown: (text) => {
      dialogueLog.addEntry({
        rabbitId: 'founderLeung',
        fallbackName: t().founderLeung.name,
        furColor: '#f5f1ec',
        shirtColor: '#c8a97e',
        text,
        kind: 'dialogue',
      });
    },
    onFounderLeungClose: (farewellCloud) => {
      balloonCouple.setLeungTalkingToPlayer(false);
      playerController.clearQueuedActions();
      if (farewellCloud && balloonCouple.leung.root.visible) {
        balloonCouple.leung.dialogueCloud.showTemporaryLine(farewellCloud, 4.2);
      }
    },
    onLobbyReceptionReact: () => {
      if (isIndoors && currentIndoorKind === 'lobby256') {
        lobby256Interior.triggerReceptionistReact(true, 'happy');
      }
    },
    onLobbyReceptionLineShown: (text) => {
      const season = lobby256Interior.getReceptionistSeason();
      dialogueLog.addEntry({
        rabbitId: 'haohao',
        fallbackName: t().rabbitNames.haohao ?? '皓皓兔',
        furColor: '#ece7da',
        shirtColor: season === 'winter' ? '#b91d2b' : '#566472',
        text,
        kind: 'dialogue',
      });
    },
    onLobbyReceptionSwitchSeason: (season) => {
      if (isIndoors && currentIndoorKind === 'lobby256') {
        lobby256Interior.setReceptionistSeason(season);
        if (haohaoActor) {
          haohaoActor.doll.setCustomOutfitSpec(
            season === 'winter' ? HAOHAO_WINTER_OUTFIT : HAOHAO_SUMMER_OUTFIT
          );
        }
        sfxSystem.playUiChime();
      }
    },
    onLobbyReceptionClose: (farewellCloud) => {
      playerController.clearQueuedActions();
      lobbyReceptionIdleTimer = 6.5;
      if (farewellCloud && isIndoors && currentIndoorKind === 'lobby256') {
        lobby256Interior.showReceptionistLine(farewellCloud, 4.4);
      }
    },
  });

  function updateTalkHudText(): void {
    const tr = t();
    if (nearTalkLeung) {
      talkComplimentBtn.textContent =
        !nearTalkFounder && !nearTalkRabbit && !nearTalkLeungDialogue
          ? tr.founderLeung.complimentBtnWithKey
          : tr.founderLeung.complimentBtn;
      talkComplimentBtn.classList.remove('hidden');
    } else {
      talkComplimentBtn.classList.add('hidden');
    }

    if (nearTalkFounder) {
      const founderName = tr.founderPatrol.founderName;
      talkActionBtn.textContent = `${tr.talk.promptPrefix}${founderName}${tr.talk.promptSuffix}`;
      talkActionBtn.classList.remove('hidden');
      talkBotherBtn.textContent =
        isIndoors && founderIndoor.getCurrentSpot() === 'treadmill'
          ? tr.founderIndoor.treadmillSpeedUpBtnHint
          : tr.founderIndoor.botherBtnHint;
      talkBotherBtn.classList.remove('hidden');
      if (nearTalkRabbit) {
        const localizedName =
          tr.rabbitNames[nearTalkRabbit.doll.config.id] ?? nearTalkRabbit.doll.config.name;
        talkGiftBtn.textContent = `${tr.talk.giftPrefix}${localizedName}${tr.talk.giftSuffix}`;
        talkGiftBtn.classList.remove('hidden');
        talkSwitchBtn.textContent = `${tr.talk.switchPrefix}${localizedName}${tr.talk.switchSuffix}`;
        talkSwitchBtn.classList.remove('hidden');
      } else {
        talkGiftBtn.classList.add('hidden');
        talkSwitchBtn.classList.add('hidden');
      }
      return;
    }
    talkBotherBtn.classList.add('hidden');
    if (nearTalkLeung && nearTalkLeungDialogue) {
      const leungName = tr.founderLeung.name;
      talkActionBtn.textContent = `${tr.talk.promptPrefix}${leungName}${tr.talk.promptSuffix}`;
      talkActionBtn.classList.remove('hidden');
      if (nearTalkRabbit) {
        const localizedName =
          tr.rabbitNames[nearTalkRabbit.doll.config.id] ?? nearTalkRabbit.doll.config.name;
        talkGiftBtn.textContent = `${tr.talk.giftPrefix}${localizedName}${tr.talk.giftSuffix}`;
        talkGiftBtn.classList.remove('hidden');
        talkSwitchBtn.textContent = `${tr.talk.switchPrefix}${localizedName}${tr.talk.switchSuffix}`;
        talkSwitchBtn.classList.remove('hidden');
      } else {
        talkGiftBtn.classList.add('hidden');
        talkSwitchBtn.classList.add('hidden');
      }
      return;
    }
    if (!nearTalkRabbit) {
      talkActionBtn.classList.add('hidden');
      talkGiftBtn.classList.add('hidden');
      talkSwitchBtn.classList.add('hidden');
      return;
    }
    const localizedName =
      tr.rabbitNames[nearTalkRabbit.doll.config.id] ?? nearTalkRabbit.doll.config.name;
    talkActionBtn.textContent = `${tr.talk.promptPrefix}${localizedName}${tr.talk.promptSuffix}`;
    talkActionBtn.classList.remove('hidden');
    talkGiftBtn.textContent = `${tr.talk.giftPrefix}${localizedName}${tr.talk.giftSuffix}`;
    talkGiftBtn.classList.remove('hidden');
    talkSwitchBtn.textContent = `${tr.talk.switchPrefix}${localizedName}${tr.talk.switchSuffix}`;
    talkSwitchBtn.classList.remove('hidden');
  }

  function canPlayerStartTalk(): boolean {
    if (boats.rowing) return false;
    if (dialogueBox.isOpen() || isGiftPickerOpen() || isWeddingPhotoActive) return false;
    const player = rabbits[activeIndex];
    return !(
      isIndoors ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isRoasting ||
      isFishing ||
      isPlayerOnFerrisWheel() ||
      isPlayerOnHotAirBalloon() ||
      isPlayerInProposalGroundWait() ||
      playerSlidePhase !== 'none' ||
      playerSpinnerSeatIndex >= 0 ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerPlazaBenchSeatIndex >= 0 ||
      isPlayerOnFerrisWheel() ||
      playerSpinnerKnockedTimer > 0 ||
      player.vehicleTransition !== null
    );
  }

  function isRabbitAvailableForTalk(target: RabbitActor): boolean {
    const player = rabbits[activeIndex];
    const ferrisSt = ferrisRiders.get(target);
    const ridingFerris = target.isOnFerrisWheel && ferrisSt?.phase !== 'queued';
    return (
      target !== player &&
      target.indoorRoom === null &&
      !target.isNpcDriving &&
      !target.isNpcBiking &&
      !target.isOnBus &&
      !ridingFerris &&
      !target.isOnHotAirBalloon &&
      !target.isOnBoatTrip &&
      target.vehicleTransition === null &&
      !target.inRingMatch &&
      target.knockedDownTimer <= 0
    );
  }

  function cancelNpcFerrisQueue(target: RabbitActor): void {
    const st = ferrisRiders.get(target);
    if (!st || st.phase !== 'queued') return;
    ferrisRiders.delete(target);
    const qIdx = ferrisQueue.indexOf(target);
    if (qIdx !== -1) {
      ferrisQueue.splice(qIdx, 1);
    }
    target.isOnFerrisWheel = false;
  }

  function startTalkingTo(target: RabbitActor | null): void {
    if (!target || !canPlayerStartTalk() || !isRabbitAvailableForTalk(target)) return;
    const player = rabbits[activeIndex];

    cancelNpcFerrisQueue(target);
    indoorOccupancy.abortDoorWalk(target, 16);
    if (boatReturn.isActiveFor(target)) {
      boatReturn.cancel(target);
    }
    if (lampRepair.isActiveFor(target)) {
      lampRepair.cancel(target);
    }
    if (bbqReplace.isActiveFor(target)) {
      bbqReplace.cancel(target);
    }
    if (stallEvent.isActiveFor(target)) {
      stallEvent.releaseActor(target);
    }
    if (catwalkEvent.isActiveFor(target)) {
      catwalkEvent.releaseActor(target);
    }
    if (founderPatrolEvent.isActiveFor(target)) {
      founderPatrolEvent.releaseActor(target);
    }
    if (chiefLecture.isActiveFor(target)) {
      chiefLecture.cancel(isIndoors);
    }
    cancelNpcBbq(target);
    cancelNpcPark(target);
    cancelNpcPond(target);
    cancelNpcPlazaBench(target, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
    target.laiseeTimer = 0;
    target.laiseeTargetPos = null;
    target.talkingToPlayer = true;
    player.velocity.set(0, 0, 0);
    playerController.clearQueuedActions();
    dialogueBox.start(player, target, activeTimeOfDay === 'night');
  }

  function startTalkingToFounder(): void {
    if (isIndoors) {
      if (
        dialogueBox.isOpen() ||
        currentIndoorKind !== 'cottage' ||
        isSleeping ||
        isRunningTreadmill ||
        isSittingOnSofa ||
        isUsingMacbook ||
        !founderIndoor.isPlayerInSameRoom()
      ) {
        return;
      }
      const player = rabbits[activeIndex];
      player.velocity.set(0, 0, 0);
      playerController.clearQueuedActions();
      founderIndoor.setTalkingToPlayer(true);
      dialogueBox.startFounderChat(player, activeTimeOfDay === 'night');
      return;
    }
    if (!canPlayerStartTalk() || !founderPatrolEvent.isActive()) return;
    const player = rabbits[activeIndex];
    player.velocity.set(0, 0, 0);
    playerController.clearQueuedActions();
    founderPatrolEvent.setTalkingToPlayer(true);
    dialogueBox.startFounderChat(player, activeTimeOfDay === 'night');
  }

  function startTalkingToFounderLeung(): void {
    if (isIndoors || !canPlayerStartTalk() || !balloonCouple.isLeungWaitingAtBalloonField()) return;
    const player = rabbits[activeIndex];
    player.velocity.set(0, 0, 0);
    playerController.clearQueuedActions();
    balloonCouple.setLeungTalkingToPlayer(true, player.doll.root.position);
    dialogueBox.startFounderLeungChat(player, activeTimeOfDay === 'night');
  }

  function complimentNearestLeung(): void {
    if (isIndoors || !nearTalkLeung || !canPlayerStartTalk()) return;
    const leungPos = balloonCouple.getLeungGroundPosition();
    if (!leungPos) return;
    const player = rabbits[activeIndex];
    if (!balloonCouple.reactToPlayerCompliment(player.doll.root.position)) return;

    const dx = leungPos.x - player.doll.root.position.x;
    const dz = leungPos.z - player.doll.root.position.z;
    if (Math.hypot(dx, dz) > 0.05) {
      player.doll.root.rotation.y = Math.atan2(dx, dz);
    }
    if (player.isGrounded) {
      player.velocity.y = Math.max(player.velocity.y, 4.4);
      player.isGrounded = false;
    }
    sfxSystem.playUiChime();
    const lines = t().founderLeung.playerComplimentLines;
    const line = lines[Math.floor(Math.random() * lines.length)];
    player.dialogueCloud.showTemporaryLine(line, 3.8);
  }

  function startTalkingToNearest(): void {
    if (isIndoors) {
      if (nearTalkFounder && founderIndoor.isPlayerInSameRoom()) {
        startTalkingToFounder();
      }
      return;
    }
    if (nearTalkFounder && founderPatrolEvent.isActive()) {
      startTalkingToFounder();
      return;
    }
    if (nearTalkLeung && nearTalkLeungDialogue && balloonCouple.isLeungWaitingAtBalloonField()) {
      startTalkingToFounderLeung();
      return;
    }
    if (!nearTalkRabbit && nearTalkLeung) {
      complimentNearestLeung();
      return;
    }
    if (nearTalkRabbit) {
      const player = rabbits[activeIndex];
      const chatRares = ['head_crown', 'hand_carrot_wand'];
      const unowned = chatRares.filter((id) => !inventory.hasItemAnywhere(player.doll.config.id, id));
      if (unowned.length > 0 && Math.random() < 0.22) {
        const rewardId = unowned[Math.floor(Math.random() * unowned.length)];
        inventory.addItem(player.doll.config.id, rewardId, 1);
        const tr = t().inventory;
        player.dialogueCloud.showTemporaryLine(
          `${tr.rareFoundPrefix}${getItemName(rewardId, getLocale())}`,
          4.0
        );
      }
    }
    startTalkingTo(nearTalkRabbit);
  }

  function switchToNearestRabbit(): void {
    if (
      isIndoors ||
      dialogueBox.isOpen() ||
      isGiftPickerOpen() ||
      isWeddingPhotoActive ||
      isPolaroidOpen() ||
      isSettingsOpen() ||
      !nearTalkRabbit
    ) {
      return;
    }
    const idx = rabbits.indexOf(nearTalkRabbit);
    if (idx !== -1 && idx !== activeIndex) {
      selectRabbit(idx);
    }
  }

  talkActionBtn.addEventListener('click', startTalkingToNearest);
  talkComplimentBtn.addEventListener('click', complimentNearestLeung);
  talkBotherBtn.addEventListener('click', () => {
    tryBotherFounderWithHands();
  });
  talkGiftBtn.addEventListener('click', () => startGiftingTo(nearTalkRabbit));
  talkSwitchBtn.addEventListener('click', switchToNearestRabbit);

  let isIndoors = false;
  let currentIndoorKind:
    | 'cottage'
    | 'chapel'
    | 'gym'
    | 'office'
    | 'mathAcademy'
    | 'lobby256'
    | 'floor11'
    | 'floor10'
    | 'floor9'
    | 'floor8'
    | 'floor7'
    | 'floor6'
    | 'floor5'
    | 'floor4'
    | 'floor3'
    | 'rabbitHome' = 'cottage';
  let currentRabbitHomeId: string | null = null;
  let currentRabbitHomeRoom: RabbitHomeRoomInstance | null = null;
  let isDoingRabbitHomeHobby = false;
  let isRestingInRabbitHome = false;
  let isJoiningRabbitHomeGathering = false;
  let playerRabbitHomeHobbySlot = 0;
  let nearRabbitHomeRest = false;
  let nearRabbitHomeHobbyIndex = -1;
  let nearRabbitHomeHostIndex = -1;
  let nearRabbitHomeGathering = false;
  let nearMathQuiz = false;
  let nearMathSeatIndex = -1;
  let playerMathSeatIndex = -1;
  let mathDeanIndex = -1;
  let mathDeanLineTimer = 0;
  let mathDeanLineIndex = 0;
  interface RabbitHomeHostEntry {
    rabbitIndex: number;
    slotIndex: number;
    isOwner: boolean;
    lineTimer: number;
    lineIndex: number;
  }
  let rabbitHomeHosts: RabbitHomeHostEntry[] = [];
  interface HomeEvictionState {
    ownerIndex: number;
    target: 'player' | 'npc';
    intruderIndex: number;
    phase: 'approaching' | 'scolding' | 'fleeing';
    timer: number;
  }
  let homeEviction: HomeEvictionState | null = null;
  let homeOwnerReturnTimer = 0;
  let currentCottageHasBed = false;
  let currentCottageIsLiving = false;
  let currentCottageIsKitchen = false;
  let currentCottageIsBathroom = false;
  let isSleeping = false;
  let isRunningTreadmill = false;
  let isSittingOnSofa = false;
  let isUsingMacbook = false;
  let isSittingInChiefChair = false;
  let isSittingInLobbySofa = false;
  let nearLobbyElevator = false;
  let nearFloor11Desk = false;
  let nearFloor10Dine = false;
  let nearFloor9Dine = false;
  let nearFloor8Dine = false;
  let nearFloor7Dine = false;
  let nearFloor6Dine = false;
  let isSittingFloor10 = false;
  let isSittingFloor9 = false;
  let isSittingFloor8 = false;
  let isSittingFloor7 = false;
  let isSittingFloor6 = false;
  let isSittingRes256 = false;
  let isSleepingRes256 = false;
  let nearRes256Sofa = false;
  let nearRes256Bed = false;
  let nearRes256Feature = false;
  let res256FeatureCloudTimer = 0;

  function getActiveRes256Floor(): Apartment256ResidentialFloorInterior | null {
    if (currentIndoorKind === 'floor5') return floor5Interior;
    if (currentIndoorKind === 'floor4') return floor4Interior;
    if (currentIndoorKind === 'floor3') return floor3Interior;
    return null;
  }
  let lobbyNpcSleeping = false;
  let lobbyNpcSleepLineTimer = 0;
  let lobbyBluebellDisturbedTimer = 0;
  let lobbyBluebellDisturbCount = 0;
  let nearLobbySleepBluebell = false;
  let elevator256Open = false;

  const elevator256ModalEl = document.getElementById('elevator-256-modal') as HTMLElement | null;
  const elevator256TitleEl = document.getElementById('elevator-256-title') as HTMLElement | null;
  const elevator256SubtitleEl = document.getElementById('elevator-256-subtitle') as HTMLElement | null;
  const elevator256FloorsEl = document.getElementById('elevator-256-floors') as HTMLElement | null;
  const elevator256CloseBtn = document.getElementById('elevator-256-close-btn') as HTMLButtonElement | null;

  function closeElevator256Modal(): void {
    elevator256Open = false;
    elevator256ModalEl?.classList.add('hidden');
  }

  elevator256CloseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeElevator256Modal();
  });
  elevator256ModalEl?.addEventListener('click', (e) => {
    if (e.target === elevator256ModalEl) {
      closeElevator256Modal();
    }
  });

  function openElevator256Modal(): void {
    if (!isIndoors || !elevator256ModalEl || !elevator256FloorsEl) return;
    const tr = t().cottage;
    if (elevator256TitleEl) elevator256TitleEl.textContent = tr.elevator256Title;
    if (elevator256SubtitleEl) elevator256SubtitleEl.textContent = tr.elevator256Subtitle;
    elevator256FloorsEl.innerHTML = '';

    const floors: Array<{ id: Apartment256FloorId; label: string }> = [
      { id: 'floor11', label: tr.elevatorFloor11Label },
      { id: 'floor10', label: tr.elevatorFloor10Label },
      { id: 'floor9', label: tr.elevatorFloor9Label },
      { id: 'floor8', label: tr.elevatorFloor8Label },
      { id: 'floor7', label: tr.elevatorFloor7Label },
      { id: 'floor6', label: tr.elevatorFloor6Label },
      { id: 'floor5', label: tr.elevatorFloor5Label },
      { id: 'floor4', label: tr.elevatorFloor4Label },
      { id: 'floor3', label: tr.elevatorFloor3Label },
    ];
    if (currentIndoorKind !== 'lobby256') {
      floors.push({ id: 'lobby256', label: tr.elevatorFloorGLabel });
    }

    for (const fl of floors) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'elevator-floor-btn';
      const isCurrent = currentIndoorKind === fl.id;
      btn.disabled = isCurrent;
      const labelSpan = document.createElement('span');
      labelSpan.textContent = fl.label;
      btn.appendChild(labelSpan);
      if (isCurrent) {
        const badge = document.createElement('span');
        badge.className = 'elevator-floor-badge';
        badge.textContent = tr.elevator256CurrentBadge;
        btn.appendChild(badge);
      } else {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          rideElevator256To(fl.id);
        });
      }
      elevator256FloorsEl.appendChild(btn);
    }

    elevator256Open = true;
    rabbits[activeIndex]?.velocity.set(0, 0, 0);
    playerController.clearQueuedActions();
    elevator256ModalEl.classList.remove('hidden');
    cottagePromptEl.classList.add('hidden');
  }

  function populateLobby256Visitors(roomOccupants: ReturnType<typeof indoorOccupancy.getOccupants>): void {
    lobbyNpcIndex = -1;
    lobbyNpcSitting = false;
    lobbyNpcSleeping = false;
    lobbyNpcSleepLineTimer = 1.8;
    lobbyBluebellDisturbedTimer = 0;
    nearLobbySleepBluebell = false;
    lobbyReceptionIdleTimer = 1.8;
    const loungerOcc = roomOccupants.find((o) => o.role === 'lobby');
    lobby256Interior.onEnterLobby(rabbits[activeIndex].doll.config.id, Boolean(loungerOcc), rabbits);

    let loungerIdx = -1;
    if (loungerOcc) {
      loungerIdx = loungerOcc.rabbitIndex;
    } else if (!lobby256Interior.areOilKingsOnSofa() && Math.random() < 0.72) {
      // Frequently let a village bunny sit on the 256 sofa (or 訓覺兔 nap on it!)
      const candidates = ['bluebell', 'poppy', 'velvet', 'plum', 'clover', 'barnaby']
        .map((id) => rabbits.findIndex((r) => r.doll.config.id === id))
        .filter((idx) => idx >= 0 && idx !== activeIndex);
      if (candidates.length > 0) {
        loungerIdx = candidates[Math.floor(Math.random() * candidates.length)];
      }
    }

    if (loungerIdx >= 0) {
      const lounger = rabbits[loungerIdx];
      lobbyNpcIndex = loungerIdx;
      lounger.doll.root.visible = true;
      lounger.doll.setSelected(false);
      if (lounger.doll.config.id === 'bluebell') {
        // 訓覺兔 lies down sleeping under his cozy blanket on the 256 lobby cream sofa!
        lobbyNpcSleeping = true;
        lobbyNpcSitting = false;
        lounger.doll.setSleepBlanketStyle(null);
        const sleepPos = lobby256Interior.loungeNpcSleepSurface;
        lounger.doll.root.position.set(sleepPos.x, sleepPos.y, sleepPos.z);
        lounger.doll.root.rotation.set(
          -Math.PI / 2,
          lobby256Interior.loungeNpcSleepYaw + Math.PI / 2,
          0
        );
      } else {
        lobbyNpcSitting = true;
        lobbyNpcSleeping = false;
        const npcSeat = lobby256Interior.loungeNpcSeatSurface;
        lounger.doll.root.position.set(
          npcSeat.x,
          npcSeat.y - lounger.doll.getSeatedRootOffset(),
          npcSeat.z
        );
        lounger.doll.root.rotation.set(0, lobby256Interior.loungeNpcSeatYaw, 0);
      }
    }
  }

  function rideElevator256To(targetFloor: Apartment256FloorId): void {
    closeElevator256Modal();
    if (!isIndoors) return;
    sfxSystem.playUiChime();

    // Clear any seated state & previous lobby sofa NPC visibility
    isSittingInLobbySofa = false;
    isSittingFloor10 = false;
    isSittingFloor9 = false;
    isSittingFloor8 = false;
    isSittingFloor7 = false;
    isSittingFloor6 = false;
    isSittingRes256 = false;
    nearRes256Feature = false;
    res256FeatureCloudTimer = 0;
    seatedChatter.resetAll();
    if (isSleepingRes256) {
      isSleepingRes256 = false;
      isSleeping = false;
      rabbits[activeIndex]?.doll.setSleepBlanketStyle(null);
    }
    if (lobbyNpcIndex >= 0 && lobbyNpcIndex !== activeIndex) {
      rabbits[lobbyNpcIndex].doll.root.visible = false;
      rabbits[lobbyNpcIndex].doll.root.rotation.set(0, 0, 0);
    }
    lobbyNpcIndex = -1;
    lobbyNpcSitting = false;
    lobbyNpcSleeping = false;
    lobbyBluebellDisturbedTimer = 0;
    nearLobbySleepBluebell = false;

    interiorRegistry.hideAll({ group: 'apartment256', notifyLeave: true });

    currentIndoorKind = targetFloor;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.setSelected(true);

    if (targetFloor === 'lobby256') {
      lobby256Interior.root.visible = true;
      const roomOccupants = indoorOccupancy.getOccupants('lobby256', activeIndex);
      populateLobby256Visitors(roomOccupants);
      actor.doll.root.position.set(
        lobby256Interior.elevatorSpot.x + 0.55,
        0,
        lobby256Interior.elevatorSpot.z
      );
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    } else if (targetFloor === 'floor11') {
      floor11Interior.root.visible = true;
      actor.doll.root.position.copy(floor11Interior.spawnPos);
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    } else if (targetFloor === 'floor10') {
      floor10Interior.root.visible = true;
      floor10Interior.onEnter(actor.doll.config.id, rabbits);
      actor.doll.root.position.copy(floor10Interior.spawnPos);
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    } else if (targetFloor === 'floor9') {
      floor9Interior.root.visible = true;
      floor9Interior.onEnter();
      actor.doll.root.position.copy(floor9Interior.spawnPos);
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    } else if (targetFloor === 'floor8') {
      floor8Interior.root.visible = true;
      floor8Interior.onEnter(actor.doll.config.id, rabbits);
      actor.doll.root.position.copy(floor8Interior.spawnPos);
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    } else if (targetFloor === 'floor7') {
      floor7Interior.root.visible = true;
      floor7Interior.onEnter(actor.doll.config.id, rabbits);
      actor.doll.root.position.copy(floor7Interior.spawnPos);
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    } else if (targetFloor === 'floor6') {
      floor6Interior.root.visible = true;
      floor6Interior.onEnter(actor.doll.config.id, rabbits);
      actor.doll.root.position.copy(floor6Interior.spawnPos);
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    } else if (targetFloor === 'floor5') {
      floor5Interior.root.visible = true;
      floor5Interior.onEnter(actor.doll.config.id, rabbits);
      actor.doll.root.position.copy(floor5Interior.spawnPos);
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    } else if (targetFloor === 'floor4') {
      floor4Interior.root.visible = true;
      floor4Interior.onEnter(actor.doll.config.id, rabbits);
      actor.doll.root.position.copy(floor4Interior.spawnPos);
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    } else if (targetFloor === 'floor3') {
      floor3Interior.root.visible = true;
      floor3Interior.onEnter(actor.doll.config.id, rabbits);
      actor.doll.root.position.copy(floor3Interior.spawnPos);
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    }

    nearLobbyReception = false;
    nearLobbySofa = false;
    nearLobbyStatue = false;
    lobbyStatueMimicTimer = 0;
    lobbyStatueDidFall = false;
    nearLobbyElevator = false;
    nearFloor11Desk = false;
    nearFloor10Dine = false;
    nearFloor9Dine = false;
    nearFloor8Dine = false;
    nearFloor7Dine = false;
    nearFloor6Dine = false;
    nearRes256Sofa = false;
    nearRes256Bed = false;
    nearIndoorExit = false;
    updateCottageHudText();
  }

  function disturbSleepingBluebellInLobby(): void {
    if (
      !isIndoors ||
      currentIndoorKind !== 'lobby256' ||
      !lobbyNpcSleeping ||
      lobbyNpcIndex < 0 ||
      lobbyBluebellDisturbedTimer > 0
    ) {
      return;
    }
    const bluebell = rabbits[lobbyNpcIndex];
    const player = rabbits[activeIndex];
    if (!bluebell || !player) return;

    sfxSystem.playShove();
    lobbyBluebellDisturbedTimer = 4.6;
    lobbyNpcSleepLineTimer = 7.2;

    // 訓覺兔 bolts upright on the sofa as his blanket gets yanked off!
    const seatPos = lobby256Interior.loungeNpcSeatSurface;
    bluebell.doll.root.position.set(
      seatPos.x,
      seatPos.y - bluebell.doll.getSeatedRootOffset(),
      seatPos.z
    );
    bluebell.doll.root.rotation.set(0, lobby256Interior.loungeNpcSeatYaw, 0);

    const tr = t().cottage;
    const playerLine =
      tr.disturbBluebellPlayerLines[
        lobbyBluebellDisturbCount % tr.disturbBluebellPlayerLines.length
      ];
    const npcLine =
      tr.disturbBluebellNpcLines[lobbyBluebellDisturbCount % tr.disturbBluebellNpcLines.length];
    lobbyBluebellDisturbCount++;

    lobbyBellTimer = 4.0;
    player.dialogueCloud.showTemporaryLine(playerLine, 3.8);
    bluebell.dialogueCloud.showTemporaryLine(npcLine, 4.4);

    if (!lobby256Interior.isLeungVisitingReception()) {
      lobby256Interior.showReceptionistLine(tr.disturbBluebellHaohaoLine, 4.2);
      lobby256Interior.triggerReceptionistReact(true, 'happy');
      lobbyReceptionIdleTimer = 8.0;
    }
    updateCottageHudText();
  }

  function toggleFloor11Desk(): void {
    if (!isIndoors || currentIndoorKind !== 'floor11') return;
    const raised = floor11Interior.toggleDeskHeight();
    sfxSystem.playUiChime();
    const tr = t().cottage;
    rabbits[activeIndex].dialogueCloud.showTemporaryLine(
      raised ? tr.desk11RaisedLine : tr.desk11LoweredLine,
      4.0
    );
    updateCottageHudText();
  }

  function sitFloor10(): void {
    if (!isIndoors || currentIndoorKind !== 'floor10' || isSittingFloor10) return;
    isSittingFloor10 = true;
    const actor = rabbits[activeIndex];
    const seat = floor10Interior.dineSeatSurface;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
    actor.doll.root.rotation.set(0, floor10Interior.dineSeatYaw, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function standFloor10(): void {
    if (!isSittingFloor10) return;
    isSittingFloor10 = false;
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(floor10Interior.dineSpot);
    actor.doll.root.rotation.set(0, Math.PI, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function sitFloor9(): void {
    if (!isIndoors || currentIndoorKind !== 'floor9' || isSittingFloor9) return;
    isSittingFloor9 = true;
    const actor = rabbits[activeIndex];
    const seat = floor9Interior.dineSeatSurface;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
    actor.doll.root.rotation.set(0, floor9Interior.dineSeatYaw, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function standFloor9(): void {
    if (!isSittingFloor9) return;
    isSittingFloor9 = false;
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(floor9Interior.dineSpot);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function sitFloor8(): void {
    if (!isIndoors || currentIndoorKind !== 'floor8' || isSittingFloor8) return;
    isSittingFloor8 = true;
    const actor = rabbits[activeIndex];
    const seat = floor8Interior.dineSeatSurface;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
    actor.doll.root.rotation.set(0, floor8Interior.dineSeatYaw, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function standFloor8(): void {
    if (!isSittingFloor8) return;
    isSittingFloor8 = false;
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(floor8Interior.dineSpot);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function sitFloor7(): void {
    if (!isIndoors || currentIndoorKind !== 'floor7' || isSittingFloor7) return;
    isSittingFloor7 = true;
    const actor = rabbits[activeIndex];
    const seat = floor7Interior.dineSeatSurface;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
    actor.doll.root.rotation.set(0, floor7Interior.dineSeatYaw, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function standFloor7(): void {
    if (!isSittingFloor7) return;
    isSittingFloor7 = false;
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(floor7Interior.dineSpot);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function sitFloor6(): void {
    if (!isIndoors || currentIndoorKind !== 'floor6' || isSittingFloor6) return;
    isSittingFloor6 = true;
    const actor = rabbits[activeIndex];
    const seat = floor6Interior.dineSeatSurface;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
    actor.doll.root.rotation.set(0, floor6Interior.dineSeatYaw, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function standFloor6(): void {
    if (!isSittingFloor6) return;
    isSittingFloor6 = false;
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(floor6Interior.dineSpot);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function sitRes256Sofa(): void {
    const resFloor = getActiveRes256Floor();
    if (!isIndoors || !resFloor || isSittingRes256 || isSleepingRes256) return;
    isSittingRes256 = true;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    const seat = resFloor.sofaSeatSurface;
    actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
    actor.doll.root.rotation.set(0, resFloor.sofaSeatYaw, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function standRes256Sofa(): void {
    const resFloor = getActiveRes256Floor();
    if (!isSittingRes256 || !resFloor) return;
    isSittingRes256 = false;
    nearRes256Feature = false;
    res256FeatureCloudTimer = 0;
    seatedChatter.resetAll();
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(resFloor.sofaSpot);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function sleepRes256Bed(): void {
    const resFloor = getActiveRes256Floor();
    if (!isIndoors || !resFloor || isSleepingRes256 || isSittingRes256) return;
    isSleepingRes256 = true;
    isSleeping = true;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.setSleepBlanketStyle(resFloor.bedBlanketStyle);
    resFloor.getBedSleepPos(actor.doll.config.scale ?? 1, actor.doll.root.position);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function wakeRes256Bed(): void {
    const resFloor = getActiveRes256Floor();
    if (!isSleepingRes256 || !resFloor) return;
    isSleepingRes256 = false;
    isSleeping = false;
    const actor = rabbits[activeIndex];
    actor.doll.setSleepBlanketStyle(null);
    actor.doll.root.position.copy(resFloor.bedSpot);
    actor.doll.root.rotation.set(0, Math.PI, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function triggerRes256Feature(): void {
    const resFloor = getActiveRes256Floor();
    if (!isIndoors || !resFloor || isSittingRes256 || isSleepingRes256) return;
    sfxSystem.playUiChime();
    const msg = resFloor.triggerFeature();
    const actor = rabbits[activeIndex];
    actor.dialogueCloud.showTemporaryLine(msg, 4.6);
    res256FeatureCloudTimer = 4.7;
    updateCottageHudText();
  }
  let isUsingToilet = false;
  let isTakingBath = false;
  let playerDiningSeatIndex = -1;
  let nearDiningSeatIndex = -1;
  let nearClockDoor = false;
  let nearToilet = false;
  let nearBathtub = false;
  let nearDoor: CottageDoorSpot | null = null;
  let nearIndoorExit = false;
  let nearBed = false;
  let nearTreadmill = false;
  let nearSofa = false;
  let nearTv = false;
  let nearMacbook = false;
  let nearChiefDesk = false;
  let nearLobbyReception = false;
  let nearLobbySofa = false;
  let nearLobbyStatue = false;
  let lobbyStatueMimicTimer = 0;
  let lobbyStatueDidFall = false;
  let lobbyBellLineIndex = 0;
  let lobbyBellTimer = 0;
  let lobbyReceptionIdleTimer = 0;
  let lobbyReceptionIdleIndex = 0;
  let nearAngelStatue = false;
  let angelBlessingTimer = 0;
  let angelBlessingIndex = 0;
  let nearGymDummyIndex = -1;
  let playerGymDummyIndex = -1;
  let playerGymPose: KungFuPose = 'punch';
  let playerGymPoseTimer = 0;
  let playerGymHitTimer = 0;
  let playerGymCombo = 0;
  let playerGymLineTimer = 0;
  let playerGymLineIndex = 0;
  interface GymNpcTrainee {
    rabbitIndex: number;
    dummyIndex: number;
    pose: KungFuPose;
    poseTimer: number;
    hitTimer: number;
    lineTimer: number;
    lineIndex: number;
  }
  let gymNpcTrainees: GymNpcTrainee[] = [];
  const sofaNpcIndex = rabbits.findIndex((r) => r.doll.config.id === 'chloe');
  let sofaNpcWatchingTv = false;
  let sofaNpcLineTimer = 0;
  let sofaNpcLineIndex = 0;
  const macbookNpcIndex = rabbits.findIndex((r) => r.doll.config.id === 'shaggy');
  let macbookNpcUsing = false;
  let macbookNpcLineTimer = 0;
  let macbookNpcLineIndex = 0;
  interface KitchenNpcDiner {
    rabbitIndex: number;
    seatIndex: number;
    lineTimer: number;
    lineIndex: number;
  }
  let kitchenNpcDiners: KitchenNpcDiner[] = [];
  const kitchenChefIndex = rabbits.findIndex((r) => r.doll.config.id === 'peachy');
  let kitchenChefCooking = false;
  let kitchenChefLineTimer = 0;
  let kitchenChefLineIndex = 0;
  const chiefNpcIndex = rabbits.findIndex((r) => r.doll.config.id === 'bean');
  let chiefNpcAtDesk = false;
  let chiefNpcLineTimer = 0;
  let chiefNpcLineIndex = 0;
  let lobbyNpcIndex = -1;
  let lobbyNpcSitting = false;
  const seatedChatter = new SeatedChatterSystem();
  let returnDoorPos = new THREE.Vector3(0, 0, 3);
  let returnDoorYaw = 0;

  function getCurrentPlayerIndoorRoom(): IndoorRoomId | null {
    if (!isIndoors) return null;
    if (currentIndoorKind === 'office') return 'office';
    if (currentIndoorKind === 'gym') return 'gym';
    if (currentIndoorKind === 'lobby256') return 'lobby256';
    if (currentIndoorKind === 'cottage') {
      if (currentCottageIsLiving) return 'living';
      if (currentCottageIsKitchen || currentCottageIsBathroom) return 'kitchen';
    }
    return null;
  }

  function placeActorInChiefChair(actor: RabbitActor): void {
    const seat = officeInterior.chiefSeatSurface;
    actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
    actor.doll.root.rotation.set(0, 0, 0);
  }

  function sitInChiefChair(): void {
    if (!isIndoors || currentIndoorKind !== 'office' || isSittingInChiefChair || chiefNpcAtDesk) return;
    isSittingInChiefChair = true;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    placeActorInChiefChair(actor);
    actor.doll.setSelected(false);
    const lines = t().cottage.chiefIdleLines;
    actor.dialogueCloud.showTemporaryLine(lines[chiefNpcLineIndex % lines.length], 4.2);
    chiefNpcLineIndex = (chiefNpcLineIndex + 1) % lines.length;
    updateCottageHudText();
  }

  function standFromChiefChair(): void {
    if (!isSittingInChiefChair) return;
    isSittingInChiefChair = false;
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(officeInterior.deskSpot);
    actor.doll.root.rotation.set(0, Math.PI, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function greetVillageChief(): void {
    if (
      !isIndoors ||
      currentIndoorKind !== 'office' ||
      !chiefNpcAtDesk ||
      chiefNpcIndex < 0 ||
      dialogueBox.isOpen()
    ) {
      return;
    }
    const player = rabbits[activeIndex];
    const chief = rabbits[chiefNpcIndex];
    if (!player || !chief || player === chief) return;
    player.velocity.set(0, 0, 0);
    playerController.clearQueuedActions();
    chiefNpcLineTimer = 8.0;
    dialogueBox.startChiefOfficeReport(player, chief);
  }

  function sitOnLobbySofa(): void {
    if (!isIndoors || currentIndoorKind !== 'lobby256' || isSittingInLobbySofa) return;
    isSittingInLobbySofa = true;
    const actor = rabbits[activeIndex];
    const seat = lobby256Interior.loungeSeatSurface;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
    actor.doll.root.rotation.set(0, lobby256Interior.loungeSeatYaw, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function standFromLobbySofa(): void {
    if (!isSittingInLobbySofa) return;
    isSittingInLobbySofa = false;
    isSittingFloor10 = false;
    isSittingFloor9 = false;
    isSittingFloor8 = false;
    isSittingFloor7 = false;
    isSittingFloor6 = false;
    isSittingRes256 = false;
    nearRes256Feature = false;
    res256FeatureCloudTimer = 0;
    seatedChatter.resetAll();
    isSleepingRes256 = false;
    lobbyNpcSleeping = false;
    closeElevator256Modal();
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(lobby256Interior.loungeSofaSpot);
    actor.doll.root.rotation.set(0, -Math.PI * 0.5, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function startImitateLobbyStatue(): void {
    if (!isIndoors || currentIndoorKind !== 'lobby256' || lobbyStatueMimicTimer > 0) return;
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(lobby256Interior.statueSpot);
    actor.doll.root.rotation.set(0, -Math.PI / 2, 0);
    actor.velocity.set(0, 0, 0);
    lobbyStatueMimicTimer = 2.95;
    lobbyStatueDidFall = false;
    actor.dialogueCloud.showTemporaryLine(
      getLocale() === 'zh-TW'
        ? '睇我模仿呢個高難度藝術銅像平衡 Pose… 穩住穩住！🧘‍♂️✨'
        : 'Watch me nail this impossible bronze statue balance pose… steady! 🧘‍♂️✨',
      2.2
    );
    updateCottageHudText();
  }

  function ringLobbyConciergeBell(): void {
    if (!isIndoors || currentIndoorKind !== 'lobby256' || dialogueBox.isOpen()) return;
    lobby256Interior.triggerConciergeBell();
    sfxSystem.playUiChime();
    const player = rabbits[activeIndex];
    if (!player) return;
    player.velocity.set(0, 0, 0);
    playerController.clearQueuedActions();
    lobbyBellTimer = 0;
    lobbyReceptionIdleTimer = 8.0;
    // Reference lobbyBellLineIndex so the counter stays warm if needed
    lobbyBellLineIndex = (lobbyBellLineIndex + 1) % Math.max(1, t().cottage.lobbyConciergeLines.length);
    dialogueBox.startLobbyReceptionChat(player, lobby256Interior.getReceptionistSeason());
  }

  function standFromSofa(): void {
    if (!isSittingOnSofa) return;
    isSittingOnSofa = false;
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(interior.sofaSpot);
    actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function placeActorOnSofaSeat(actor: RabbitActor, seatSurfacePos: THREE.Vector3): void {
    actor.doll.root.position.set(
      seatSurfacePos.x,
      seatSurfacePos.y - actor.doll.getSeatedRootOffset(),
      seatSurfacePos.z
    );
    actor.doll.root.rotation.set(0, Math.PI / 2, 0);
  }

  function sitOnSofa(): void {
    if (!isIndoors || !currentCottageIsLiving || isSittingOnSofa) return;
    isSittingOnSofa = true;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    placeActorOnSofaSeat(actor, interior.sofaSeatPlayer);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function toggleLivingTv(): void {
    if (!isIndoors || !currentCottageIsLiving) return;
    const nextTvOn = !interior.isTvOn();
    interior.setTvOn(nextTvOn);
    indoorOccupancy.setLivingTvOn(nextTvOn);
    updateCottageHudText();
  }

  function placeActorOnMacbookFloor(actor: RabbitActor): void {
    const seat = interior.macbookSeatPos;
    actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
    actor.doll.root.rotation.set(0, interior.macbookSeatYaw, 0);
  }

  function startUsingMacbook(): void {
    if (!isIndoors || !currentCottageIsLiving || isUsingMacbook || macbookNpcUsing) return;
    isUsingMacbook = true;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    placeActorOnMacbookFloor(actor);
    actor.doll.setSelected(false);
    interior.setMacbookOpen(true);
    updateCottageHudText();
  }

  function stopUsingMacbook(): void {
    if (!isUsingMacbook) return;
    isUsingMacbook = false;
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(interior.macbookStandPos);
    actor.doll.root.rotation.set(0, interior.macbookSeatYaw, 0);
    actor.doll.setSelected(true);
    interior.setMacbookOpen(false);
    updateCottageHudText();
  }

  function placeActorOnDiningSeat(actor: RabbitActor, seatIndex: number): void {
    const seat = interior.diningSeats[seatIndex];
    if (!seat) return;
    actor.doll.root.position.set(
      seat.seatPos.x,
      seat.seatPos.y - actor.doll.getSeatedRootOffset(),
      seat.seatPos.z
    );
    actor.doll.root.rotation.set(0, seat.faceYaw, 0);
  }

  function sitAtDiningTable(seatIndex: number): void {
    if (!isIndoors || !currentCottageIsKitchen || playerDiningSeatIndex >= 0) return;
    if (seatIndex < 0 || seatIndex >= interior.diningSeats.length) return;
    playerDiningSeatIndex = seatIndex;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    placeActorOnDiningSeat(actor, seatIndex);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function standFromDiningTable(): void {
    if (playerDiningSeatIndex < 0) return;
    const seat = interior.diningSeats[playerDiningSeatIndex];
    playerDiningSeatIndex = -1;
    const actor = rabbits[activeIndex];
    actor.doll.setSweating(false);
    if (seat) {
      actor.doll.root.position.copy(seat.standPos);
      actor.doll.root.rotation.set(0, seat.faceYaw, 0);
    }
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function enterKitchenBathroom(): void {
    if (!isIndoors || !currentCottageIsKitchen) return;
    sfxSystem.playDoorOpen();
    standFromDiningTable();
    currentCottageIsKitchen = false;
    currentCottageIsBathroom = true;
    nearClockDoor = false;
    nearDiningSeatIndex = -1;
    nearToilet = false;
    nearBathtub = false;
    const busyKitchenActors: RabbitActor[] = [];
    for (const diner of kitchenNpcDiners) {
      const dActor = rabbits[diner.rabbitIndex];
      dActor.doll.root.visible = false;
      busyKitchenActors.push(dActor);
    }
    if (kitchenChefCooking && kitchenChefIndex >= 0) {
      rabbits[kitchenChefIndex].doll.root.visible = false;
      busyKitchenActors.push(rabbits[kitchenChefIndex]);
    }
    busyKitchenActors.push(...founderIndoor.getExtraKitchenCompanionActors());
    founderIndoor.setHiddenForBathroom(true);
    interior.setRoomStyle('bathroom');
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(interior.spawnPos);
    actor.doll.root.rotation.set(0, Math.PI, 0);
    const caughtBather = bathroomShower.onEnterBathroom(actor, busyKitchenActors);
    if (caughtBather) {
      playerFounderGreetCloudTimer = 3.8;
      // Gently frame either the bathtub or toilet so the startled rabbit is right in view!
      followCamera.yaw = bathroomShower.getActiveActivity() === 'toilet' ? 0.14 : -0.28;
    }
    updateCottageHudText();
  }

  function exitBathroomToKitchen(): void {
    if (!isIndoors || !currentCottageIsBathroom) return;
    sfxSystem.playDoorClose();
    standFromToilet();
    exitBathtub();
    bathroomShower.onExitBathroom(true);
    currentCottageIsBathroom = false;
    currentCottageIsKitchen = true;
    nearToilet = false;
    nearBathtub = false;
    nearIndoorExit = false;
    interior.setRoomStyle('kitchen');
    for (const diner of kitchenNpcDiners) {
      rabbits[diner.rabbitIndex].doll.root.visible = true;
    }
    if (kitchenChefCooking && kitchenChefIndex >= 0) {
      rabbits[kitchenChefIndex].doll.root.visible = true;
    }
    founderIndoor.setHiddenForBathroom(false);
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(interior.clockDoorReturnPos);
    actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    // Frame the dining table & kitchen area immediately when stepping back out of the bathroom!
    followCamera.yaw = 0.25;
    updateCottageHudText();
  }

  function sitOnToilet(): void {
    if (!isIndoors || !currentCottageIsBathroom || isUsingToilet || bathroomShower.isOccupied()) return;
    isUsingToilet = true;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.set(
      interior.toiletSeatPos.x,
      interior.toiletSeatPos.y - actor.doll.getSeatedRootOffset(),
      interior.toiletSeatPos.z
    );
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function standFromToilet(): void {
    if (!isUsingToilet) return;
    isUsingToilet = false;
    sfxSystem.playToiletFlush();
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(interior.toiletStandPos);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function enterBathtub(): void {
    if (!isIndoors || !currentCottageIsBathroom || isTakingBath || bathroomShower.isOccupied()) return;
    isTakingBath = true;
    interior.setShowerRunning(true);
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.set(
      interior.bathSeatPos.x,
      interior.bathSeatPos.y - actor.doll.getSeatedRootOffset(),
      interior.bathSeatPos.z
    );
    actor.doll.root.rotation.set(0, -Math.PI / 2, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function exitBathtub(): void {
    if (!isTakingBath) return;
    isTakingBath = false;
    interior.setShowerRunning(false);
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(interior.bathStandPos);
    actor.doll.root.rotation.set(0, -Math.PI / 2, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function wakeUp(): void {
    if (!isSleeping) return;
    isSleeping = false;
    interior.setSleepingVisual(false);
    const actor = rabbits[activeIndex];
    actor.doll.setSleepBlanketStyle(null);
    actor.doll.root.position.copy(interior.bedSpot);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function startSleeping(): void {
    if (!isIndoors || !currentCottageHasBed || isSleeping || isRunningTreadmill) return;
    isSleeping = true;
    interior.setSleepingVisual(true);
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    const scale = actor.doll.config.scale ?? 1;
    actor.doll.setSleepBlanketStyle(WEST_COTTAGE_BED_STYLE);
    interior.getBedSleepPos(scale, actor.doll.root.position);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function stopTreadmill(): void {
    if (!isRunningTreadmill) return;
    isRunningTreadmill = false;
    interior.setTreadmillRunning(false);
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(interior.treadmillSpot);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function startTreadmill(): void {
    if (!isIndoors || !currentCottageHasBed || isSleeping || isRunningTreadmill) return;
    isRunningTreadmill = true;
    interior.setTreadmillRunning(true);
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(interior.treadmillRunPos);
    actor.doll.root.rotation.set(0, interior.treadmillRunYaw, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function stopGymTraining(): void {
    if (playerGymDummyIndex < 0) return;
    playerGymDummyIndex = -1;
    playerGymCombo = 0;
    playerGymLineTimer = 0;
    const actor = rabbits[activeIndex];
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function startGymTraining(dummyIndex: number): void {
    if (!isIndoors || currentIndoorKind !== 'gym') return;
    const dummy = gymInterior.dummies[dummyIndex];
    if (!dummy) return;
    playerGymDummyIndex = dummyIndex;
    playerGymPose = 'punch';
    playerGymPoseTimer = 1.45;
    playerGymHitTimer = 0.22;
    playerGymCombo = 1;
    playerGymLineTimer = 2.6;

    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(dummy.spotPos);
    actor.doll.root.rotation.set(0, dummy.faceYaw, 0);
    actor.doll.setSelected(false);

    gymInterior.triggerDummyHit(dummyIndex, 'punch', 1.0);
    const lines = t().cottage.gymPlayerLines;
    actor.dialogueCloud.showTemporaryLine(lines[playerGymLineIndex % lines.length], 3.2);
    playerGymLineIndex = (playerGymLineIndex + 1) % lines.length;
    updateCottageHudText();
  }

  function nextGymPose(current: KungFuPose): { pose: KungFuPose; duration: number; hitInterval: number } {
    if (current === 'punch') {
      return { pose: 'kick', duration: 1.25, hitInterval: 0.32 };
    }
    if (current === 'kick') {
      return { pose: 'stance', duration: 0.55, hitInterval: 99 };
    }
    if (current === 'stance') {
      return { pose: 'flyingKick', duration: 0.95, hitInterval: 0.24 };
    }
    return { pose: 'punch', duration: 1.45, hitInterval: 0.26 };
  }

  function startRabbitHomeRest(): void {
    if (!isIndoors || currentIndoorKind !== 'rabbitHome' || !currentRabbitHomeRoom || isRestingInRabbitHome) {
      return;
    }
    stopRabbitHomeHobby();
    isRestingInRabbitHome = true;
    isSleeping = true;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    const scale = actor.doll.config.scale ?? 1;
    // Match tucked-in sleeping blanket to this exact bed's color & pattern!
    actor.doll.setSleepBlanketStyle(currentRabbitHomeRoom.bedBlanketStyle);
    // Pick an open bed slot (supports sleeping side-by-side in shared double beds!)
    const slot0Taken = rabbitHomeHosts.some(
      (h) => h.slotIndex === 0 && rabbits[h.rabbitIndex].homeActivityMode === 'rest'
    );
    const chosenSlot = currentRabbitHomeRoom.spec.ownerIds.length > 1 && slot0Taken ? 1 : 0;
    currentRabbitHomeRoom.getRestSleepPos(scale, actor.doll.root.position, chosenSlot);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(false);

    // If the player snuck into SOMEONE ELSE'S bed, the homeowner will catch and kick them out!
    const isOwner = currentRabbitHomeRoom.spec.ownerIds.includes(actor.doll.config.id);
    if (!isOwner) {
      const presentOwner = rabbitHomeHosts.find((h) => h.isOwner);
      if (presentOwner) {
        const ownerActor = rabbits[presentOwner.rabbitIndex];
        ownerActor.homeActivityMode = 'hobby';
        ownerActor.doll.setSleepBlanketStyle(null);
        clearHomeActivityProps(ownerActor);
        if (ownerActor.doll.root.position.distanceTo(currentRabbitHomeRoom.restSpot) < 2.2) {
          ownerActor.doll.root.position.copy(currentRabbitHomeRoom.restSpot);
        }
        homeEviction = {
          ownerIndex: presentOwner.rabbitIndex,
          target: 'player',
          intruderIndex: -1,
          phase: 'approaching',
          timer: 0,
        };
      } else {
        // Homeowner is currently out, but may return in a few seconds and catch you red-handed!
        homeOwnerReturnTimer = 3.8 + Math.random() * 3.2;
      }
    } else {
      homeOwnerReturnTimer = 0;
    }
    updateCottageHudText();
  }

  function stopRabbitHomeRest(): void {
    if (!isRestingInRabbitHome) return;
    isRestingInRabbitHome = false;
    isSleeping = false;
    homeOwnerReturnTimer = 0;
    const actor = rabbits[activeIndex];
    actor.doll.setSleepBlanketStyle(null);
    if (currentRabbitHomeRoom) {
      actor.doll.root.position.copy(currentRabbitHomeRoom.restSpot);
    }
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function kickNpcIntruderAsPlayer(intruderIdx: number): void {
    if (!isIndoors || currentIndoorKind !== 'rabbitHome' || !currentRabbitHomeRoom || homeEviction) {
      return;
    }
    const player = rabbits[activeIndex];
    const intruder = rabbits[intruderIdx];
    if (!player || !intruder) return;
    const copy = HOME_TRESPASS_LINES[getLocale()];
    const scoldLines =
      intruder.doll.config.id === 'bluebell' ? copy.ownerKickBluebellLines : copy.ownerScoldLines;
    player.dialogueCloud.showTemporaryLine(
      scoldLines[Math.floor(Math.random() * scoldLines.length)],
      4.2
    );
    const fleeLines = copy.intruderFleeLines;
    intruder.dialogueCloud.showTemporaryLine(
      fleeLines[Math.floor(Math.random() * fleeLines.length)],
      4.2
    );
    intruder.homeActivityMode = 'hobby';
    intruder.doll.setSleepBlanketStyle(null);
    intruder.doll.root.position.copy(currentRabbitHomeRoom.restSpot);
    homeEviction = {
      ownerIndex: activeIndex,
      target: 'npc',
      intruderIndex: intruderIdx,
      phase: 'fleeing',
      timer: 0,
    };
    updateCottageHudText();
  }

  function startRabbitHomeHobby(slotIndex?: number): void {
    if (!isIndoors || currentIndoorKind !== 'rabbitHome' || !currentRabbitHomeRoom || isDoingRabbitHomeHobby) {
      return;
    }
    stopRabbitHomeRest();
    isDoingRabbitHomeHobby = true;
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    const spots = currentRabbitHomeRoom.hobbyActorSpots;
    let chosenSlot =
      slotIndex !== undefined && slotIndex >= 0 && slotIndex < spots.length
        ? slotIndex
        : nearRabbitHomeHobbyIndex >= 0 && nearRabbitHomeHobbyIndex < spots.length
          ? nearRabbitHomeHobbyIndex
          : 0;
    playerRabbitHomeHobbySlot = chosenSlot;
    const spot = spots[chosenSlot] ?? spots[0];
    const yOff = spot.isSeated ? spot.pos.y - actor.doll.getSeatedRootOffset() : spot.pos.y;
    actor.doll.root.position.set(spot.pos.x, yOff, spot.pos.z);
    actor.doll.root.rotation.set(0, spot.yaw, 0);
    actor.doll.setSelected(false);
    const statusLine = getLocale() === 'zh-TW' ? spot.statusZh : spot.statusEn;
    actor.dialogueCloud.showTemporaryLine(statusLine, 4.0);
    updateCottageHudText();
  }

  function stopRabbitHomeHobby(): void {
    if (!isDoingRabbitHomeHobby) return;
    isDoingRabbitHomeHobby = false;
    const actor = rabbits[activeIndex];
    clearHomeActivityProps(actor);
    if (currentRabbitHomeRoom) {
      const spot =
        currentRabbitHomeRoom.hobbyActorSpots[playerRabbitHomeHobbySlot] ??
        currentRabbitHomeRoom.hobbyActorSpots[0];
      actor.doll.root.position.copy(spot ? spot.standPos : currentRabbitHomeRoom.hobbySpot);
    }
    actor.doll.root.rotation.set(0, Math.PI, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function talkToRabbitHomeHost(): void {
    if (
      !isIndoors ||
      currentIndoorKind !== 'rabbitHome' ||
      nearRabbitHomeHostIndex < 0 ||
      dialogueBox.isOpen()
    ) {
      return;
    }
    const player = rabbits[activeIndex];
    const host = rabbits[nearRabbitHomeHostIndex];
    if (!player || !host || player === host) return;
    player.velocity.set(0, 0, 0);
    playerController.clearQueuedActions();
    host.talkingToPlayer = true;
    dialogueBox.start(player, host, activeTimeOfDay === 'night');
  }

  function visitCurrentRabbitHome(): void {
    if (dialogueBox.isOpen() || isWeddingPhotoActive || dojoRaidEvent.isActive()) return;
    const activeActor = rabbits[activeIndex];
    const homeRec = village.rabbitHomes.get(activeActor.doll.config.id);
    if (!homeRec) return;

    if (isIndoors) {
      if (currentIndoorKind === 'rabbitHome' && currentRabbitHomeId === homeRec.spec.homeId) {
        exitCottage();
        return;
      }
      exitCottage();
    }
    exitCar(true);
    if (boats.rowing) {
      boats.leave(village.colliders);
      updateBoatHudText();
    }
    exitBike(true);
    exitBus(true);
    stopRoasting();
    stopFishing();
    if (playerSpinnerSeatIndex >= 0) exitSpinner();
    if (playerSwingSeatIndex >= 0) exitSwing();
    if (playerSeesawSeatIndex >= 0) exitSeesaw();
    if (playerPlazaBenchSeatIndex >= 0) exitPlazaBench(false);
    if (playerAuroraBedIndex >= 0) exitAuroraBed(false);
    if (isPlayerOnFerrisWheel()) exitFerrisWheelAsPlayer();
    if (isPlayerOnHotAirBalloon()) exitHotAirBalloonAsPlayer();

    // Place controlled rabbit cleanly on the stepping-stone path right outside their own front door
    const door = homeRec.doorSpot;
    const forwardX = Math.sin(door.rotY);
    const forwardZ = Math.cos(door.rotY);
    const arrivalX = door.pos.x + forwardX * 0.9;
    const arrivalZ = door.pos.z + forwardZ * 0.9;
    activeActor.doll.root.position.set(
      arrivalX,
      getTerrainHeight(arrivalX, arrivalZ),
      arrivalZ
    );
    // Face directly toward their own house front door so they immediately admire it!
    const faceHouseYaw = door.rotY + Math.PI;
    activeActor.doll.root.rotation.set(0, faceHouseYaw, 0);
    activeActor.velocity.set(0, 0, 0);
    activeActor.verticalVelocity = 0;
    activeActor.isGrounded = true;
    followCamera.yaw = faceHouseYaw + Math.PI;
    followCamera.pitch = 0.28;
    const spec = homeRec.spec;
    const msg =
      getLocale() === 'zh-TW'
        ? `返到自己屋企「${spec.homeNameZh}」啦！🏠✨`
        : `Home sweet home — ${spec.homeNameEn}! 🏠✨`;
    activeActor.dialogueCloud.showTemporaryLine(msg, 4.0);
  }

  function startRabbitHomeGatheringJoin(): void {
    if (
      !isIndoors ||
      currentIndoorKind !== 'rabbitHome' ||
      !currentRabbitHomeRoom ||
      isJoiningRabbitHomeGathering
    ) {
      return;
    }
    const activeGathering = homeGathering.getActiveGathering();
    if (!activeGathering || activeGathering.homeId !== currentRabbitHomeRoom.spec.homeId) return;
    const stage = currentRabbitHomeRoom.getGatheringStage();
    if (!stage) return;

    stopRabbitHomeRest();
    stopRabbitHomeHobby();
    isJoiningRabbitHomeGathering = true;

    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;

    if (activeGathering.activity === 'tryOn') {
      actor.doll.root.position.copy(stage.tryOnModelPos);
      actor.doll.root.rotation.set(0, stage.tryOnModelYaw, 0);
      homeGathering.playerTryNextOutfit(actor);
    } else if (activeGathering.activity === 'karaoke') {
      actor.doll.root.position.copy(stage.tryOnModelPos);
      actor.doll.root.rotation.set(0, stage.tryOnModelYaw, 0);
      homeGathering.playerTriggerGatheringAction(currentRabbitHomeRoom, actor);
    } else {
      const seat = stage.getPlayerSeat(activeGathering.activity);
      const seatY = seat.pos.y - actor.doll.getSeatedRootOffset();
      actor.doll.root.position.set(seat.pos.x, seatY, seat.pos.z);
      actor.doll.root.rotation.set(0, seat.yaw, 0);
      if (activeGathering.activity === 'boardgame') {
        homeGathering.playerRollBoardGame(currentRabbitHomeRoom, actor);
      } else if (
        activeGathering.activity === 'hotpot' ||
        activeGathering.activity === 'mahjong' ||
        activeGathering.activity === 'movie'
      ) {
        homeGathering.playerTriggerGatheringAction(currentRabbitHomeRoom, actor);
      }
    }
    sfxSystem.playUiOpen();
    updateCottageHudText();
  }

  function stopRabbitHomeGatheringJoin(): void {
    if (!isJoiningRabbitHomeGathering) return;
    isJoiningRabbitHomeGathering = false;
    const actor = rabbits[activeIndex];
    homeGathering.clearPlayerTryOn(actor);
    if (currentRabbitHomeRoom) {
      const stage = currentRabbitHomeRoom.getGatheringStage();
      const activeGathering = homeGathering.getActiveGathering();
      if (stage && activeGathering) {
        if (activeGathering.activity === 'tryOn' || activeGathering.activity === 'karaoke') {
          actor.doll.root.position.set(0, 0, 2.05);
        } else {
          const seat = stage.getPlayerSeat(activeGathering.activity);
          actor.doll.root.position.copy(seat.standPos);
        }
      }
    }
    actor.doll.root.position.y = 0;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    updateCottageHudText();
  }

  function handleGatheringSecondaryAction(): void {
    if (
      !isIndoors ||
      currentIndoorKind !== 'rabbitHome' ||
      !currentRabbitHomeRoom ||
      !isJoiningRabbitHomeGathering
    ) {
      return;
    }
    const activeGathering = homeGathering.getActiveGathering();
    if (!activeGathering || activeGathering.homeId !== currentRabbitHomeRoom.spec.homeId) return;
    const actor = rabbits[activeIndex];
    if (activeGathering.activity === 'boardgame') {
      sfxSystem.playUiClick();
      homeGathering.playerRollBoardGame(currentRabbitHomeRoom, actor);
    } else if (activeGathering.activity === 'tryOn') {
      sfxSystem.playUiOpen();
      homeGathering.playerTryNextOutfit(actor);
    } else if (
      activeGathering.activity === 'hotpot' ||
      activeGathering.activity === 'mahjong' ||
      activeGathering.activity === 'karaoke' ||
      activeGathering.activity === 'movie'
    ) {
      sfxSystem.playUiClick();
      homeGathering.playerTriggerGatheringAction(currentRabbitHomeRoom, actor);
    }
  }

  function visitActiveGatheringHome(): void {
    if (dialogueBox.isOpen() || isWeddingPhotoActive || dojoRaidEvent.isActive()) return;
    const g = homeGathering.getActiveGathering();
    if (!g) return;
    const homeRec = village.rabbitHomes.get(g.homeId);
    if (!homeRec) return;

    const activeActor = rabbits[activeIndex];
    if (isIndoors) {
      if (currentIndoorKind === 'rabbitHome' && currentRabbitHomeId === g.homeId) {
        return;
      }
      exitCottage();
    }
    exitCar(true);
    if (boats.rowing) {
      boats.leave(village.colliders);
      updateBoatHudText();
    }
    exitBike(true);
    exitBus(true);
    stopRoasting();
    stopFishing();
    if (playerSpinnerSeatIndex >= 0) exitSpinner();
    if (playerSwingSeatIndex >= 0) exitSwing();
    if (playerSeesawSeatIndex >= 0) exitSeesaw();
    if (playerPlazaBenchSeatIndex >= 0) exitPlazaBench(false);
    if (playerAuroraBedIndex >= 0) exitAuroraBed(false);
    if (isPlayerOnFerrisWheel()) exitFerrisWheelAsPlayer();
    if (isPlayerOnHotAirBalloon()) exitHotAirBalloonAsPlayer();

    const door = homeRec.doorSpot;
    const forwardX = Math.sin(door.rotY);
    const forwardZ = Math.cos(door.rotY);
    const arrivalX = door.pos.x + forwardX * 0.9;
    const arrivalZ = door.pos.z + forwardZ * 0.9;
    activeActor.doll.root.position.set(
      arrivalX,
      getTerrainHeight(arrivalX, arrivalZ),
      arrivalZ
    );
    const faceHouseYaw = door.rotY + Math.PI;
    activeActor.doll.root.rotation.set(0, faceHouseYaw, 0);
    activeActor.velocity.set(0, 0, 0);
    activeActor.verticalVelocity = 0;
    activeActor.isGrounded = true;
    followCamera.yaw = faceHouseYaw + Math.PI;
    followCamera.pitch = 0.28;

    const locale = getLocale();
    const pack = HOME_GATHERING_COPY[locale];
    const actCopy = pack.activities[g.activity];
    const homeName = locale === 'zh-TW' ? g.spec.homeNameZh : g.spec.homeNameEn;
    activeActor.dialogueCloud.showTemporaryLine(
      pack.arrivalToast(homeName, actCopy.shortTitle, actCopy.icon),
      4.4
    );
    sfxSystem.playUiOpen();
  }

  goHomeBtn?.addEventListener('click', visitCurrentRabbitHome);
  gatheringPillBtn?.addEventListener('click', visitActiveGatheringHome);

  function enterCottage(door: CottageDoorSpot): void {
    if (isIndoors) return;
    sfxSystem.playDoorOpen();
    exitWeddingPhoto();
    dialogueBox.close();
    closeGiftPicker();
    exitCar(true);
    if (boats.rowing) {
      boats.leave(village.colliders);
      updateBoatHudText();
    }
    exitBike(true);
    exitBus(true);
    stopRoasting();
    stopFishing();
    isIndoors = true;
    currentIndoorKind =
      door.kind === 'chapel'
        ? 'chapel'
        : door.kind === 'gym'
          ? 'gym'
          : door.kind === 'office'
            ? 'office'
            : door.kind === 'mathAcademy'
              ? 'mathAcademy'
              : door.kind === 'lobby256'
                ? 'lobby256'
                : door.kind === 'rabbitHome'
                  ? 'rabbitHome'
                  : 'cottage';
    currentRabbitHomeId =
      currentIndoorKind === 'rabbitHome'
        ? (door.homeId ??
          RABBIT_HOME_SPEC_BY_ID[door.ownerRabbitId ?? '']?.homeId ??
          door.ownerRabbitId ??
          null)
        : null;
    currentRabbitHomeRoom = null;
    isDoingRabbitHomeHobby = false;
    isRestingInRabbitHome = false;
    isJoiningRabbitHomeGathering = false;
    nearRabbitHomeRest = false;
    nearRabbitHomeHobbyIndex = -1;
    nearRabbitHomeHostIndex = -1;
    nearRabbitHomeGathering = false;
    rabbitHomeHosts = [];
    homeEviction = null;
    homeOwnerReturnTimer = 0;
    const roomStyle = door.interiorStyle ?? (door.hasBed ? 'bedroom' : 'empty');
    currentCottageHasBed = currentIndoorKind === 'cottage' && door.hasBed;
    currentCottageIsLiving = currentIndoorKind === 'cottage' && roomStyle === 'living';
    currentCottageIsKitchen = currentIndoorKind === 'cottage' && roomStyle === 'kitchen';
    currentCottageIsBathroom = false;
    isSleeping = false;
    isRunningTreadmill = false;
    if (interiorLazy.isBuilt()) {
      interior.setTreadmillRunning(false);
    }
    isSittingOnSofa = false;
    isUsingMacbook = false;
    isSittingInChiefChair = false;
    isSittingInLobbySofa = false;
    isSittingFloor10 = false;
    isSittingFloor9 = false;
    isSittingFloor8 = false;
    isSittingFloor7 = false;
    isSittingFloor6 = false;
    isSittingRes256 = false;
    nearRes256Feature = false;
    res256FeatureCloudTimer = 0;
    seatedChatter.resetAll();
    isSleepingRes256 = false;
    nearRes256Sofa = false;
    nearRes256Bed = false;
    lobbyNpcSleeping = false;
    closeElevator256Modal();
    isUsingToilet = false;
    isTakingBath = false;
    playerDiningSeatIndex = -1;
    nearDiningSeatIndex = -1;
    nearClockDoor = false;
    nearToilet = false;
    nearBathtub = false;
    nearSofa = false;
    nearTv = false;
    nearMacbook = false;
    nearChiefDesk = false;
    nearMathQuiz = false;
    nearMathSeatIndex = -1;
    playerMathSeatIndex = -1;
    mathDeanIndex = -1;
    nearLobbyReception = false;
    nearLobbySofa = false;
    nearAngelStatue = false;
    nearIndoorExit = false;
    cottagePromptEl.classList.add('hidden');
    angelBlessingTimer = 0;
    lobbyBellTimer = 0;
    nearGymDummyIndex = -1;
    playerGymDummyIndex = -1;
    playerGymCombo = 0;
    gymNpcTrainees = [];
    sofaNpcWatchingTv = false;
    macbookNpcUsing = false;
    kitchenNpcDiners = [];
    kitchenChefCooking = false;
    chiefNpcAtDesk = false;
    lobbyNpcSitting = false;
    lobbyNpcIndex = -1;
    seatedChatter.resetAll();
    returnDoorPos.copy(door.pos);
    returnDoorYaw = door.rotY;

    // Hide exterior world, vehicles, and other bunnies; show cozy interior!
    village.root.visible = false;
    car.root.visible = false;
    lambo.root.visible = false;
    iceCreamTruck.root.visible = false;
    bike.root.visible = false;
    bus.root.visible = false;
    rabbits.forEach((r, idx) => {
      r.doll.root.visible = idx === activeIndex;
      r.doll.setLodState(true, true);
    });
    const isChapel = currentIndoorKind === 'chapel';
    const isGym = currentIndoorKind === 'gym';
    const isOffice = currentIndoorKind === 'office';
    const isMathAcademy = currentIndoorKind === 'mathAcademy';
    const isLobby256 = currentIndoorKind === 'lobby256';
    const isRabbitHome = currentIndoorKind === 'rabbitHome';
    if (isRabbitHome) {
      interiorRegistry.hideAll();
      if (currentRabbitHomeId) {
        currentRabbitHomeRoom = rabbitHomeInteriors.showHome(currentRabbitHomeId);
      } else {
        rabbitHomeInteriors.hideAll();
      }
    } else {
      const targetInteriorId = isChapel
        ? 'chapel'
        : isGym
          ? 'gym'
          : isOffice
            ? 'office'
            : isMathAcademy
              ? 'mathAcademy'
              : isLobby256
                ? 'lobby256'
                : 'cottage';
      interiorRegistry.showOnly(targetInteriorId);
      rabbitHomeInteriors.hideAll();
    }
    const roomId = getDoorRoomId(door);
    const roomOccupants = roomId ? indoorOccupancy.getOccupants(roomId, activeIndex) : [];

    if (isRabbitHome && currentRabbitHomeRoom && currentRabbitHomeId) {
      // 0. If this house is currently hosting a multi-rabbit gathering, stage the party props & guests!
      const isGatheringHere = homeGathering.onPlayerEnterHome(currentRabbitHomeRoom, activeIndex);

      // 1. Spawn ALL rightful owner roommates currently inside this home (unless already in the gathering circle)!
      const ownerIds = currentRabbitHomeRoom.spec.ownerIds;
      ownerIds.forEach((oid, slotIndex) => {
        const ownerIdx = rabbits.findIndex((r) => r.doll.config.id === oid);
        if (
          ownerIdx >= 0 &&
          ownerIdx !== activeIndex &&
          !(isGatheringHere && homeGathering.isActorInGathering(rabbits[ownerIdx])) &&
          rabbits[ownerIdx].homeRoutine === 'atHomeInside' &&
          (rabbits[ownerIdx].currentHomeTargetId === currentRabbitHomeId ||
            rabbits[ownerIdx].currentHomeTargetId === null)
        ) {
          const host = rabbits[ownerIdx];
          host.doll.root.visible = true;
          host.doll.setSelected(false);
          host.doll.setSleepBlanketStyle(currentRabbitHomeRoom!.bedBlanketStyle);
          const hScale = host.doll.config.scale ?? 1;
          if (host.homeActivityMode === 'rest') {
            currentRabbitHomeRoom!.getRestSleepPos(hScale, host.doll.root.position, slotIndex);
            host.doll.root.rotation.set(0, 0, 0);
          } else {
            const spots = currentRabbitHomeRoom!.hobbyActorSpots;
            const spot = spots[slotIndex % spots.length] ?? spots[0];
            const hy = spot.isSeated ? spot.pos.y - host.doll.getSeatedRootOffset() : spot.pos.y;
            host.doll.root.position.set(spot.pos.x, hy, spot.pos.z);
            host.doll.root.rotation.set(0, spot.yaw, 0);
          }
          rabbitHomeHosts.push({
            rabbitIndex: ownerIdx,
            slotIndex,
            isOwner: true,
            lineTimer: 1.6 + slotIndex * 2.8 + Math.random() * 1.4,
            lineIndex: host.homeLineIndex,
          });
        }
      });

      // 2. Also spawn any sneaky non-owner intruder (e.g., 訓覺兔) currently napping in this house's bed (never gathering guests)!
      rabbits.forEach((intruder, intruderIdx) => {
        if (
          intruderIdx === activeIndex ||
          ownerIds.includes(intruder.doll.config.id) ||
          intruder.isInHomeGathering ||
          (isGatheringHere && homeGathering.isActorInGathering(intruder)) ||
          intruder.homeRoutine !== 'atHomeInside' ||
          intruder.currentHomeTargetId !== currentRabbitHomeId
        ) {
          return;
        }
        intruder.homeActivityMode = 'rest';
        intruder.doll.root.visible = true;
        intruder.doll.setSelected(false);
        intruder.doll.setSleepBlanketStyle(currentRabbitHomeRoom!.bedBlanketStyle);
        const slot0Taken = rabbitHomeHosts.some(
          (h) => h.slotIndex === 0 && rabbits[h.rabbitIndex].homeActivityMode === 'rest'
        );
        const bedSlot = currentRabbitHomeRoom!.spec.ownerIds.length > 1 && slot0Taken ? 1 : 0;
        currentRabbitHomeRoom!.getRestSleepPos(
          intruder.doll.config.scale ?? 1,
          intruder.doll.root.position,
          bedSlot
        );
        intruder.doll.root.rotation.set(0, 0, 0);
        rabbitHomeHosts.push({
          rabbitIndex: intruderIdx,
          slotIndex: bedSlot,
          isOwner: false,
          lineTimer: 1.4 + Math.random() * 1.2,
          lineIndex: intruder.homeLineIndex,
        });
      });

      // 3. If both a homeowner AND a sneaky intruder are inside together, catch & chase them out live!
      const ownerInside = rabbitHomeHosts.find((h) => h.isOwner);
      const intruderInside = rabbitHomeHosts.find((h) => !h.isOwner);
      if (ownerInside && intruderInside) {
        const ownerActor = rabbits[ownerInside.rabbitIndex];
        ownerActor.homeActivityMode = 'hobby';
        ownerActor.doll.setSleepBlanketStyle(null);
        clearHomeActivityProps(ownerActor);
        homeEviction = {
          ownerIndex: ownerInside.rabbitIndex,
          target: 'npc',
          intruderIndex: intruderInside.rabbitIndex,
          phase: 'approaching',
          timer: 0,
        };
      }
    } else if (isLobby256) {
      // 皓皓兔 is always stationed at the 256 Residence reception desk!
      // 梁敏嬋 sometimes visits reception for her parcel, and rabbits sit / 訓覺兔 naps on the sofa!
      populateLobby256Visitors(roomOccupants);
    } else if (isMathAcademy) {
      // Chun Chun (willow) lectures behind the podium unless the player is already playing as Chun Chun!
      const willowIdx = rabbits.findIndex((r) => r.doll.config.id === 'willow');
      if (willowIdx >= 0 && willowIdx !== activeIndex) {
        mathDeanIndex = willowIdx;
        const dean = rabbits[willowIdx];
        dean.doll.root.visible = true;
        dean.doll.root.position.copy(mathAcademyInterior.teacherSpot);
        dean.doll.root.rotation.set(0, 0, 0);
        dean.doll.setSelected(false);
        mathDeanLineTimer = 1.2;
      }
    } else if (isOffice) {
      // Check if Village Chief 吊頸兔 is currently lecturing naughty 訓覺兔 inside the office!
      const lectureInOffice = chiefLecture.onEnterOffice(
        rabbits[activeIndex],
        placeActorInChiefChair
      );
      if (lectureInOffice) {
        chiefNpcAtDesk = true;
      } else {
        // 吊頸兔 (bean) sits behind the desk only when actually on duty inside the office!
        const chiefOcc = roomOccupants.find((o) => o.role === 'chief');
        if (chiefOcc) {
          const chief = chiefOcc.actor;
          chiefNpcAtDesk = true;
          chief.doll.root.visible = true;
          placeActorInChiefChair(chief);
          chief.doll.setSelected(false);
          chiefNpcLineTimer = 1.4;
        }
      }
    } else if (isGym) {
      // Show whichever 粗腳兔 masters are actually training inside the Boxing Gym right now!
      const gymOccupants = roomOccupants.filter((o) => o.role === 'gym');
      gymOccupants.forEach((occ, i) => {
        const dummyIndex = occ.slotIndex >= 0 ? occ.slotIndex : i === 0 ? 0 : 2;
        const dummy = gymInterior.dummies[dummyIndex];
        if (!dummy) return;
        const master = occ.actor;
        master.doll.root.visible = true;
        master.doll.root.position.copy(dummy.spotPos);
        master.doll.root.rotation.set(0, dummy.faceYaw, 0);
        master.doll.setSelected(false);
        gymNpcTrainees.push({
          rabbitIndex: occ.rabbitIndex,
          dummyIndex,
          pose: i % 2 === 0 ? 'punch' : 'kick',
          poseTimer: 0.9 + Math.random() * 0.8,
          hitTimer: 0.25 + i * 0.14,
          lineTimer: 1.8 + i * 3.0 + Math.random() * 1.5,
          lineIndex: i * 2,
        });
      });
    } else if (!isChapel) {
      interior.setRoomStyle(roomStyle);
      interior.setSleepingVisual(false);
      const founderWillOccupyThisCottage =
        !founderPatrolEvent.isActive() && founderIndoor.isInCottageStyle(roomStyle);
      const indoorOccupiedForFounder: RabbitActor[] = [];
      if (currentCottageIsLiving) {
        // Show Say my name (chloe) on the sofa only if she is genuinely inside AND 王柏然 isn't lying across the sofa!
        const sofaOcc = roomOccupants.find((o) => o.role === 'sofa');
        if (sofaOcc && !founderWillOccupyThisCottage) {
          const chloe = sofaOcc.actor;
          sofaNpcWatchingTv = true;
          chloe.doll.root.visible = true;
          placeActorOnSofaSeat(chloe, interior.sofaSeatNpc);
          chloe.doll.setSelected(false);
          sofaNpcLineTimer = 2.2;
          indoorOccupancy.setLivingTvOn(true);
          interior.setTvChannel('makeup');
          interior.setTvOn(true);
          indoorOccupiedForFounder.push(chloe);
        } else {
          interior.setTvChannel('makeup');
          interior.setTvOn(indoorOccupancy.isLivingTvOn());
        }
        // Show ROSE (shaggy) using the MacBook only if genuinely inside the living room!
        const macbookOcc = roomOccupants.find((o) => o.role === 'macbook');
        if (macbookOcc) {
          const rose = macbookOcc.actor;
          macbookNpcUsing = true;
          rose.doll.root.visible = true;
          placeActorOnMacbookFloor(rose);
          rose.doll.setSelected(false);
          macbookNpcLineTimer = 2.6;
          interior.setMacbookOpen(true, true);
          indoorOccupiedForFounder.push(rose);
        } else {
          interior.setMacbookOpen(false, true);
        }
      } else if (currentCottageIsKitchen) {
        interior.setTvOn(false);
        interior.setMacbookOpen(false, true);
        const founderKitchenSpot = founderWillOccupyThisCottage
          ? founderIndoor.getCurrentSpot()
          : 'none';
        const reserveFounderSeat = founderKitchenSpot === 'kitchenDining';
        const founderTakesStove = founderKitchenSpot === 'kitchenWeirdCook';
        const usedSeats = new Set<number>(reserveFounderSeat ? [0] : []);
        const maxNpcDiners = reserveFounderSeat ? 2 : 3;

        // Show whichever diners are genuinely inside the kitchen right now!
        const dinerOccupants = roomOccupants.filter((o) => o.role === 'diner');
        const seatPriority = reserveFounderSeat ? [1, 2, 3] : [0, 1, 2, 3];
        dinerOccupants.forEach((occ, i) => {
          if (kitchenNpcDiners.length >= maxNpcDiners) return;
          let seatIndex = occ.slotIndex >= 0 ? occ.slotIndex : i;
          if (usedSeats.has(seatIndex)) {
            const alt = seatPriority.find((s) => !usedSeats.has(s));
            if (alt === undefined) return;
            seatIndex = alt;
          }
          usedSeats.add(seatIndex);
          const diner = occ.actor;
          diner.doll.root.visible = true;
          placeActorOnDiningSeat(diner, seatIndex);
          diner.doll.setSelected(false);
          kitchenNpcDiners.push({
            rabbitIndex: occ.rabbitIndex,
            seatIndex,
            lineTimer: 1.8 + i * 2.8 + Math.random() * 1.6,
            lineIndex: Math.floor(Math.random() * 4),
          });
          indoorOccupiedForFounder.push(diner);
        });
        // Show 大B 2號 (peachy) cooking at the stove only if genuinely inside AND 王柏然 isn't cooking weird food there!
        const chefOcc = roomOccupants.find((o) => o.role === 'chef');
        if (chefOcc && !founderTakesStove) {
          const chef = chefOcc.actor;
          kitchenChefCooking = true;
          chef.doll.root.visible = true;
          chef.doll.root.position.copy(interior.kitchenCookSpot);
          chef.doll.root.rotation.set(0, interior.kitchenCookYaw, 0);
          chef.doll.setSelected(false);
          chef.doll.setCookingSpatulaVisible(true);
          kitchenChefLineTimer = 2.0 + Math.random() * 1.5;
          kitchenChefLineIndex = Math.floor(Math.random() * 5);
          indoorOccupiedForFounder.push(chef);
        }
        founderIndoor.onEnterCottage(
          roomStyle,
          rabbits[activeIndex],
          indoorOccupiedForFounder,
          founderPatrolEvent.isActive(),
          Array.from(usedSeats)
        );
      } else {
        interior.setTvOn(false);
        founderIndoor.onEnterCottage(
          roomStyle,
          rabbits[activeIndex],
          indoorOccupiedForFounder,
          founderPatrolEvent.isActive()
        );
      }
      if (currentCottageIsLiving) {
        founderIndoor.onEnterCottage(
          roomStyle,
          rabbits[activeIndex],
          indoorOccupiedForFounder,
          founderPatrolEvent.isActive()
        );
      }
    }
    scene.fog = null;
    scene.background = indoorBg;
    sunLight.intensity = 0.25;
    sunLight.castShadow = false;
    hemiLight.intensity = 0.35;

    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(
      isRabbitHome && currentRabbitHomeRoom
        ? currentRabbitHomeRoom.spawnPos
        : isChapel
          ? chapelInterior.spawnPos
          : isGym
            ? gymInterior.spawnPos
            : isOffice
              ? officeInterior.spawnPos
              : isMathAcademy
                ? mathAcademyInterior.spawnPos
                : isLobby256
                  ? lobby256Interior.spawnPos
                  : interior.spawnPos
    );
    actor.doll.root.rotation.set(0, Math.PI, 0);
    followCamera.yaw =
      isOffice && chiefLecture.isPlayerInOfficeWithLecture()
        ? 0.34
        : isChapel || isGym || isOffice || isMathAcademy || isLobby256 || isRabbitHome
          ? 0
          : 0.25;
    followCamera.pitch = isChapel
      ? 0.32
      : isGym
        ? 0.34
        : isOffice || isMathAcademy || isLobby256 || isRabbitHome
          ? 0.28
          : 0.42;
    updateCottageHudText();
  }

  function exitCottage(): void {
    if (!isIndoors) return;
    sfxSystem.playDoorClose();
    const exitedRoom = getCurrentPlayerIndoorRoom();
    wakeUp();
    stopTreadmill();
    standFromSofa();
    standFromDiningTable();
    standFromToilet();
    exitBathtub();
    standFromChiefChair();
    standFromLobbySofa();
    mathQuizModal.close();
    playerMathSeatIndex = -1;
    nearMathSeatIndex = -1;
    nearMathQuiz = false;
    mathDeanIndex = -1;
    stopGymTraining();
    stopRabbitHomeRest();
    stopRabbitHomeHobby();
    stopRabbitHomeGatheringJoin();
    homeGathering.onPlayerExitHome(rabbits[activeIndex], currentRabbitHomeRoom);
    if (rabbitHomeHosts.length > 0) {
      for (const h of rabbitHomeHosts) {
        clearHomeActivityProps(rabbits[h.rabbitIndex]);
      }
      rabbitHomeHosts = [];
    }
    rabbitHomeInteriors.hideAll();
    currentRabbitHomeId = null;
    currentRabbitHomeRoom = null;
    nearRabbitHomeRest = false;
    nearRabbitHomeHobbyIndex = -1;
    nearRabbitHomeHostIndex = -1;
    nearRabbitHomeGathering = false;
    cottageSecondaryBtn?.classList.add('hidden');
    homeEviction = null;
    homeOwnerReturnTimer = 0;
    // Indoor NPCs stay inside the room (never teleport back outdoors!) for full continuity
    gymNpcTrainees = [];
    kitchenNpcDiners = [];
    if (kitchenChefCooking && kitchenChefIndex >= 0) {
      rabbits[kitchenChefIndex].doll.setCookingSpatulaVisible(false);
      kitchenChefCooking = false;
    }
    sofaNpcWatchingTv = false;
    macbookNpcUsing = false;
    isUsingMacbook = false;
    if (chiefNpcAtDesk && chiefNpcIndex >= 0) {
      dialogueBox.close();
      chiefNpcAtDesk = false;
    }
    if (lobbyNpcSitting) {
      lobbyNpcSitting = false;
      lobbyNpcIndex = -1;
    }
    if (dialogueBox.isTalkingToFounder() || dialogueBox.isTalkingToFounderLeung()) {
      dialogueBox.close();
    }
    chiefLecture.onExitOffice();
    bathroomShower.onExitBathroom(false);
    founderIndoor.onExitCottage();
    nearTalkFounder = false;
    nearTalkLeung = false;
    nearTalkLeungDialogue = false;
    indoorOccupancy.onPlayerExitRoom(exitedRoom);
    seatedChatter.resetAll();
    if (interiorLazy.isBuilt()) {
      interior.setTvOn(false);
      interior.setMacbookOpen(false, true);
    }
    isIndoors = false;
    currentIndoorKind = 'cottage';
    currentCottageHasBed = false;
    currentCottageIsLiving = false;
    currentCottageIsKitchen = false;
    currentCottageIsBathroom = false;
    nearDiningSeatIndex = -1;
    nearClockDoor = false;
    nearToilet = false;
    nearBathtub = false;
    nearBed = false;
    nearTreadmill = false;
    nearSofa = false;
    nearTv = false;
    nearMacbook = false;
    nearChiefDesk = false;
    nearMathQuiz = false;
    nearMathSeatIndex = -1;
    playerMathSeatIndex = -1;
    mathDeanIndex = -1;
    nearLobbyReception = false;
    nearLobbySofa = false;
    nearAngelStatue = false;
    nearIndoorExit = false;
    cottagePromptEl.classList.add('hidden');
    angelBlessingTimer = 0;
    lobbyBellTimer = 0;
    nearGymDummyIndex = -1;
    nearIndoorExit = false;

    interiorRegistry.hideAll({ notifyLeave: true });
    closeElevator256Modal();
    isSittingFloor10 = false;
    isSittingFloor9 = false;
    isSittingFloor8 = false;
    isSittingFloor7 = false;
    isSittingFloor6 = false;
    isSittingRes256 = false;
    nearRes256Feature = false;
    res256FeatureCloudTimer = 0;
    seatedChatter.resetAll();
    if (isSleepingRes256) {
      isSleepingRes256 = false;
      isSleeping = false;
      rabbits[activeIndex]?.doll.setSleepBlanketStyle(null);
    }
    nearRes256Sofa = false;
    nearRes256Bed = false;
    if (lobbyNpcIndex >= 0 && lobbyNpcSleeping) {
      rabbits[lobbyNpcIndex].doll.root.rotation.set(0, 0, 0);
    }
    lobbyNpcSleeping = false;
    village.root.visible = true;
    car.root.visible = true;
    lambo.root.visible = true;
    iceCreamTruck.root.visible = true;
    bike.root.visible = true;
    bus.root.visible = true;
    rabbits.forEach((r, idx) => {
      r.doll.root.visible = idx === activeIndex || r.indoorRoom === null;
    });
    scene.fog = outdoorFog;
    scene.background = outdoorBg;
    sunLight.intensity = skyAtmosphere.state.sunLightIntensity;
    sunLight.castShadow = getQualityConfig(qualityPreset).shadowsEnabled;
    hemiLight.intensity = skyAtmosphere.state.hemiIntensity;
    rimLight.intensity = skyAtmosphere.state.rimIntensity;

    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(returnDoorPos);
    actor.doll.root.rotation.set(0, returnDoorYaw, 0);
    updateCottageHudText();
  }

  function prayAtAngelStatue(): void {
    if (!isIndoors || currentIndoorKind !== 'chapel' || !nearAngelStatue) return;
    chapelInterior.triggerBlessing();
    const lines = t().cottage.angelBlessings;
    const line = lines[angelBlessingIndex % lines.length];
    angelBlessingIndex = (angelBlessingIndex + 1) % lines.length;
    angelBlessingTimer = 4.6;
    rabbits[activeIndex].dialogueCloud.showTemporaryLine(line, 4.5);
  }

  function handleCottageAction(): void {
    if (isIndoors) {
      if (currentIndoorKind === 'rabbitHome') {
        if (homeEviction && homeEviction.target === 'player') {
          return;
        }
        if (isRestingInRabbitHome) {
          stopRabbitHomeRest();
        } else if (isDoingRabbitHomeHobby) {
          stopRabbitHomeHobby();
        } else if (isJoiningRabbitHomeGathering) {
          stopRabbitHomeGatheringJoin();
        } else if (nearRabbitHomeGathering) {
          startRabbitHomeGatheringJoin();
        } else if (nearRabbitHomeHostIndex >= 0) {
          const targetHostEntry = rabbitHomeHosts.find((h) => h.rabbitIndex === nearRabbitHomeHostIndex);
          const playerIsHomeOwner =
            currentRabbitHomeRoom !== null &&
            currentRabbitHomeRoom.spec.ownerIds.includes(rabbits[activeIndex].doll.config.id);
          if (targetHostEntry && !targetHostEntry.isOwner && playerIsHomeOwner) {
            kickNpcIntruderAsPlayer(nearRabbitHomeHostIndex);
          } else {
            talkToRabbitHomeHost();
          }
        } else if (nearRabbitHomeRest) {
          startRabbitHomeRest();
        } else if (nearRabbitHomeHobbyIndex >= 0) {
          startRabbitHomeHobby(nearRabbitHomeHobbyIndex);
        } else if (nearIndoorExit) {
          exitCottage();
        }
      } else if (currentIndoorKind === 'chapel') {
        if (nearAngelStatue) {
          prayAtAngelStatue();
        } else if (nearIndoorExit) {
          exitCottage();
        }
      } else if (currentIndoorKind === 'lobby256') {
        if (elevator256Open) {
          closeElevator256Modal();
        } else if (isSittingInLobbySofa) {
          standFromLobbySofa();
        } else if (nearLobbyElevator) {
          openElevator256Modal();
        } else if (nearLobbySleepBluebell) {
          disturbSleepingBluebellInLobby();
        } else if (nearLobbyReception) {
          ringLobbyConciergeBell();
        } else if (nearLobbySofa) {
          sitOnLobbySofa();
        } else if (nearLobbyStatue) {
          startImitateLobbyStatue();
        } else if (nearIndoorExit) {
          exitCottage();
        }
      } else if (currentIndoorKind === 'floor11') {
        if (elevator256Open) {
          closeElevator256Modal();
        } else if (nearLobbyElevator) {
          openElevator256Modal();
        } else if (nearFloor11Desk) {
          toggleFloor11Desk();
        }
      } else if (currentIndoorKind === 'floor10') {
        if (elevator256Open) {
          closeElevator256Modal();
        } else if (isSittingFloor10) {
          standFloor10();
        } else if (nearLobbyElevator) {
          openElevator256Modal();
        } else if (nearFloor10Dine) {
          sitFloor10();
        }
      } else if (currentIndoorKind === 'floor9') {
        if (elevator256Open) {
          closeElevator256Modal();
        } else if (isSittingFloor9) {
          standFloor9();
        } else if (nearLobbyElevator) {
          openElevator256Modal();
        } else if (nearFloor9Dine) {
          sitFloor9();
        }
      } else if (currentIndoorKind === 'floor8') {
        if (elevator256Open) {
          closeElevator256Modal();
        } else if (isSittingFloor8) {
          standFloor8();
        } else if (nearLobbyElevator) {
          openElevator256Modal();
        } else if (nearFloor8Dine) {
          sitFloor8();
        }
      } else if (currentIndoorKind === 'floor7') {
        if (elevator256Open) {
          closeElevator256Modal();
        } else if (isSittingFloor7) {
          standFloor7();
        } else if (nearLobbyElevator) {
          openElevator256Modal();
        } else if (nearFloor7Dine) {
          sitFloor7();
        }
      } else if (currentIndoorKind === 'floor6') {
        if (elevator256Open) {
          closeElevator256Modal();
        } else if (isSittingFloor6) {
          standFloor6();
        } else if (nearLobbyElevator) {
          openElevator256Modal();
        } else if (nearFloor6Dine) {
          sitFloor6();
        }
      } else if (
        currentIndoorKind === 'floor5' ||
        currentIndoorKind === 'floor4' ||
        currentIndoorKind === 'floor3'
      ) {
        if (elevator256Open) {
          closeElevator256Modal();
        } else if (isSleepingRes256) {
          wakeRes256Bed();
        } else if (isSittingRes256) {
          standRes256Sofa();
        } else if (nearLobbyElevator) {
          openElevator256Modal();
        } else if (nearRes256Bed) {
          sleepRes256Bed();
        } else if (nearRes256Sofa) {
          sitRes256Sofa();
        } else if (nearRes256Feature) {
          triggerRes256Feature();
        }
      } else if (currentIndoorKind === 'mathAcademy') {
        if (playerMathSeatIndex >= 0) {
          const seat = mathAcademyInterior.studentSeats[playerMathSeatIndex];
          playerMathSeatIndex = -1;
          if (seat) {
            rabbits[activeIndex].doll.root.position.copy(seat.standPos);
          }
          updateCottageHudText();
        } else if (nearMathQuiz) {
          mathQuizModal.openQuiz();
        } else if (nearMathSeatIndex >= 0) {
          playerMathSeatIndex = nearMathSeatIndex;
          sfxSystem.playUiClick();
          updateCottageHudText();
        } else if (nearIndoorExit) {
          exitCottage();
        }
      } else if (currentIndoorKind === 'office') {
        if (isSittingInChiefChair) {
          standFromChiefChair();
        } else if (nearChiefDesk) {
          if (chiefNpcAtDesk) {
            greetVillageChief();
          } else {
            sitInChiefChair();
          }
        } else if (nearIndoorExit) {
          exitCottage();
        }
      } else if (currentIndoorKind === 'gym') {
        if (playerGymDummyIndex >= 0) {
          stopGymTraining();
        } else if (nearGymDummyIndex >= 0) {
          startGymTraining(nearGymDummyIndex);
        } else if (nearIndoorExit) {
          exitCottage();
        }
      } else if (isSleeping) {
        wakeUp();
      } else if (isRunningTreadmill) {
        stopTreadmill();
      } else if (isSittingOnSofa) {
        standFromSofa();
      } else if (isUsingMacbook) {
        stopUsingMacbook();
      } else if (playerDiningSeatIndex >= 0) {
        standFromDiningTable();
      } else if (isUsingToilet) {
        standFromToilet();
      } else if (isTakingBath) {
        exitBathtub();
      } else if (nearBed) {
        startSleeping();
      } else if (nearTreadmill) {
        startTreadmill();
      } else if (nearMacbook) {
        startUsingMacbook();
      } else if (nearSofa) {
        sitOnSofa();
      } else if (nearClockDoor) {
        enterKitchenBathroom();
      } else if (nearToilet) {
        sitOnToilet();
      } else if (nearBathtub) {
        enterBathtub();
      } else if (nearDiningSeatIndex >= 0) {
        sitAtDiningTable(nearDiningSeatIndex);
      } else if (nearTv) {
        toggleLivingTv();
      } else if (nearIndoorExit) {
        if (currentCottageIsBathroom) {
          exitBathroomToKitchen();
        } else {
          exitCottage();
        }
      } else if (currentCottageIsBathroom && bathroomShower.isOccupied()) {
        exitBathroomToKitchen();
      }
    } else if (nearDoor) {
      enterCottage(nearDoor);
    }
  }

  function updateCottageHudText(): void {
    const tr = t();
    cottageSecondaryBtn?.classList.add('hidden');
    if (isIndoors) {
      if (currentIndoorKind === 'rabbitHome' && currentRabbitHomeRoom) {
        const spec = currentRabbitHomeRoom.spec;
        const isZh = getLocale() === 'zh-TW';
        const activeGathering = homeGathering.getActiveGathering();
        const isGatheringHere = activeGathering?.homeId === spec.homeId;
        if (isRestingInRabbitHome) {
          const isOwner = spec.ownerIds.includes(rabbits[activeIndex].doll.config.id);
          cottageActionBtn.textContent = tr.cottage.wakePrompt;
          cottageStatusEl.textContent = isOwner
            ? isZh
              ? spec.restStatusZh
              : spec.restStatusEn
            : HOME_TRESPASS_LINES[getLocale()].playerSneakStatus;
        } else if (isDoingRabbitHomeHobby) {
          const activeSpot =
            currentRabbitHomeRoom.hobbyActorSpots[playerRabbitHomeHobbySlot] ??
            currentRabbitHomeRoom.hobbyActorSpots[0];
          cottageActionBtn.textContent = tr.cottage.stopHobbyPrompt;
          cottageStatusEl.textContent = activeSpot
            ? isZh
              ? activeSpot.statusZh
              : activeSpot.statusEn
            : isZh
              ? spec.hobbyStatusZh
              : spec.hobbyStatusEn;
        } else if (isJoiningRabbitHomeGathering && isGatheringHere && activeGathering) {
          const actCopy = HOME_GATHERING_COPY[getLocale()].activities[activeGathering.activity];
          cottageActionBtn.textContent = actCopy.leavePrompt;
          cottageStatusEl.textContent = actCopy.joinedStatus;
          if (actCopy.secondaryActionPrompt && cottageSecondaryBtn) {
            cottageSecondaryBtn.textContent = actCopy.secondaryActionPrompt;
            cottageSecondaryBtn.classList.remove('hidden');
          }
        } else if (nearRabbitHomeGathering && isGatheringHere && activeGathering) {
          const actCopy = HOME_GATHERING_COPY[getLocale()].activities[activeGathering.activity];
          cottageActionBtn.textContent = actCopy.joinPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearRabbitHomeHostIndex >= 0) {
          const hostActor = rabbits[nearRabbitHomeHostIndex];
          const hostName = tr.rabbitNames[hostActor.doll.config.id] ?? hostActor.doll.config.name;
          const hostEntry = rabbitHomeHosts.find((h) => h.rabbitIndex === nearRabbitHomeHostIndex);
          const playerIsOwner = spec.ownerIds.includes(rabbits[activeIndex].doll.config.id);
          if (hostEntry && !hostEntry.isOwner && playerIsOwner) {
            const tc = HOME_TRESPASS_LINES[getLocale()];
            cottageActionBtn.textContent = `${tc.kickIntruderBtnPrefix}${hostName}${tc.kickIntruderBtnSuffix}`;
          } else {
            cottageActionBtn.textContent = `${tr.cottage.talkToHostPrefix}${hostName}${tr.cottage.talkToHostSuffix}`;
          }
          cottageStatusEl.textContent = '';
        } else if (nearRabbitHomeRest) {
          cottageActionBtn.textContent = isZh ? spec.restActionZh : spec.restActionEn;
          cottageStatusEl.textContent = '';
        } else if (nearRabbitHomeHobbyIndex >= 0) {
          const spot = currentRabbitHomeRoom.hobbyActorSpots[nearRabbitHomeHobbyIndex];
          cottageActionBtn.textContent = spot
            ? isZh
              ? spot.actionZh
              : spot.actionEn
            : isZh
              ? spec.hobbyActionZh
              : spec.hobbyActionEn;
          cottageStatusEl.textContent = '';
        } else if (nearIndoorExit) {
          cottageActionBtn.textContent = tr.cottage.exitRabbitHomePrompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'chapel') {
        if (nearAngelStatue) {
          cottageActionBtn.textContent = tr.cottage.prayAngelPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearIndoorExit) {
          cottageActionBtn.textContent = tr.cottage.exitChapelPrompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'lobby256') {
        if (isSittingInLobbySofa) {
          cottageActionBtn.textContent = tr.cottage.standLobbySofaPrompt;
          cottageStatusEl.textContent = tr.cottage.lobbySofaStatus;
        } else if (nearLobbyElevator) {
          cottageActionBtn.textContent = tr.cottage.useElevator256Prompt;
          cottageStatusEl.textContent = '';
        } else if (nearLobbySleepBluebell) {
          cottageActionBtn.textContent = tr.cottage.disturbBluebellLobbyPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearLobbyReception) {
          cottageActionBtn.textContent = tr.cottage.ringConciergePrompt;
          cottageStatusEl.textContent = '';
        } else if (nearLobbySofa) {
          cottageActionBtn.textContent = tr.cottage.sitLobbySofaPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearLobbyStatue) {
          cottageActionBtn.textContent = tr.cottage.imitateLobbyStatuePrompt;
          cottageStatusEl.textContent =
            lobbyStatueMimicTimer > 0 && lobbyStatueDidFall
              ? tr.cottage.lobbyStatueFailStatus
              : '';
        } else if (nearIndoorExit) {
          cottageActionBtn.textContent = tr.cottage.exitLobby256Prompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'floor11') {
        if (nearLobbyElevator) {
          cottageActionBtn.textContent = tr.cottage.useElevator256Prompt;
          cottageStatusEl.textContent = '';
        } else if (nearFloor11Desk) {
          cottageActionBtn.textContent = floor11Interior.isDeskRaised()
            ? tr.cottage.lowerDesk11Prompt
            : tr.cottage.raiseDesk11Prompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'floor10') {
        if (isSittingFloor10) {
          cottageActionBtn.textContent = tr.cottage.standFloor10Prompt;
          cottageStatusEl.textContent = tr.cottage.floor10DineStatus;
        } else if (nearLobbyElevator) {
          cottageActionBtn.textContent = tr.cottage.useElevator256Prompt;
          cottageStatusEl.textContent = '';
        } else if (nearFloor10Dine) {
          cottageActionBtn.textContent = tr.cottage.sitFloor10Prompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'floor9') {
        if (isSittingFloor9) {
          cottageActionBtn.textContent = tr.cottage.standFloor9Prompt;
          cottageStatusEl.textContent = tr.cottage.floor9DineStatus;
        } else if (nearLobbyElevator) {
          cottageActionBtn.textContent = tr.cottage.useElevator256Prompt;
          cottageStatusEl.textContent = '';
        } else if (nearFloor9Dine) {
          cottageActionBtn.textContent = tr.cottage.sitFloor9Prompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'floor8') {
        if (isSittingFloor8) {
          cottageActionBtn.textContent = tr.cottage.standFloor8Prompt;
          cottageStatusEl.textContent = tr.cottage.floor8DineStatus;
        } else if (nearLobbyElevator) {
          cottageActionBtn.textContent = tr.cottage.useElevator256Prompt;
          cottageStatusEl.textContent = '';
        } else if (nearFloor8Dine) {
          cottageActionBtn.textContent = tr.cottage.sitFloor8Prompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'floor7') {
        if (isSittingFloor7) {
          cottageActionBtn.textContent = tr.cottage.standFloor7Prompt;
          cottageStatusEl.textContent = tr.cottage.floor7DineStatus;
        } else if (nearLobbyElevator) {
          cottageActionBtn.textContent = tr.cottage.useElevator256Prompt;
          cottageStatusEl.textContent = '';
        } else if (nearFloor7Dine) {
          cottageActionBtn.textContent = tr.cottage.sitFloor7Prompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'floor6') {
        if (isSittingFloor6) {
          cottageActionBtn.textContent = tr.cottage.standFloor6Prompt;
          cottageStatusEl.textContent = tr.cottage.floor6DineStatus;
        } else if (nearLobbyElevator) {
          cottageActionBtn.textContent = tr.cottage.useElevator256Prompt;
          cottageStatusEl.textContent = '';
        } else if (nearFloor6Dine) {
          cottageActionBtn.textContent = tr.cottage.sitFloor6Prompt;
          cottageStatusEl.textContent = '';
        }
      } else if (
        currentIndoorKind === 'floor5' ||
        currentIndoorKind === 'floor4' ||
        currentIndoorKind === 'floor3'
      ) {
        if (isSleepingRes256) {
          cottageActionBtn.textContent = tr.cottage.wakeRes256BedPrompt;
          cottageStatusEl.textContent =
            currentIndoorKind === 'floor5'
              ? tr.cottage.floor5BedStatus
              : currentIndoorKind === 'floor4'
                ? tr.cottage.floor4BedStatus
                : tr.cottage.floor3BedStatus;
        } else if (isSittingRes256) {
          cottageActionBtn.textContent = tr.cottage.standRes256SofaPrompt;
          cottageStatusEl.textContent =
            currentIndoorKind === 'floor5'
              ? tr.cottage.floor5SofaStatus
              : currentIndoorKind === 'floor4'
                ? tr.cottage.floor4SofaStatus
                : tr.cottage.floor3SofaStatus;
        } else if (nearLobbyElevator) {
          cottageActionBtn.textContent = tr.cottage.useElevator256Prompt;
          cottageStatusEl.textContent = '';
        } else if (nearRes256Bed) {
          cottageActionBtn.textContent = tr.cottage.sleepRes256BedPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearRes256Sofa) {
          cottageActionBtn.textContent = tr.cottage.sitRes256SofaPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearRes256Feature) {
          const resFloor = getActiveRes256Floor();
          cottageActionBtn.textContent = resFloor ? resFloor.getFeaturePrompt() : '';
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'mathAcademy') {
        if (playerMathSeatIndex >= 0) {
          cottageActionBtn.textContent = tr.cottage.standMathDeskPrompt;
          cottageStatusEl.textContent = tr.cottage.mathDeskStatus;
        } else if (nearMathQuiz) {
          cottageActionBtn.textContent = tr.cottage.startMathQuizPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearMathSeatIndex >= 0) {
          cottageActionBtn.textContent = tr.cottage.sitMathDeskPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearIndoorExit) {
          cottageActionBtn.textContent = tr.cottage.exitMathAcademyPrompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'office') {
        if (isSittingInChiefChair) {
          cottageActionBtn.textContent = tr.cottage.standChiefChairPrompt;
          cottageStatusEl.textContent = tr.cottage.chiefChairStatus;
        } else if (nearChiefDesk) {
          cottageActionBtn.textContent = chiefNpcAtDesk
            ? tr.cottage.greetChiefPrompt
            : tr.cottage.sitChiefChairPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearIndoorExit) {
          cottageActionBtn.textContent = tr.cottage.exitOfficePrompt;
          cottageStatusEl.textContent = '';
        }
      } else if (currentIndoorKind === 'gym') {
        if (playerGymDummyIndex >= 0) {
          cottageActionBtn.textContent = tr.cottage.stopTrainDummyPrompt;
          cottageStatusEl.textContent = `${tr.cottage.trainingDummyStatus}${playerGymCombo} 🥊🔥`;
        } else if (nearGymDummyIndex >= 0) {
          cottageActionBtn.textContent = tr.cottage.trainDummyPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearIndoorExit) {
          cottageActionBtn.textContent = tr.cottage.exitGymPrompt;
          cottageStatusEl.textContent = '';
        }
      } else if (isSleeping) {
        cottageActionBtn.textContent = tr.cottage.wakePrompt;
        cottageStatusEl.textContent = tr.cottage.sleepingStatus;
      } else if (isRunningTreadmill) {
        cottageActionBtn.textContent = tr.cottage.stopTreadmillPrompt;
        cottageStatusEl.textContent = tr.cottage.treadmillRunningStatus;
      } else if (isSittingOnSofa) {
        cottageActionBtn.textContent = tr.cottage.standSofaPrompt;
        cottageStatusEl.textContent = interior.isTvOn()
          ? tr.cottage.sofaWatchingStatus
          : tr.cottage.sofaRelaxStatus;
      } else if (isUsingMacbook) {
        cottageActionBtn.textContent = tr.cottage.closeMacbookPrompt;
        cottageStatusEl.textContent = tr.cottage.macbookStatus;
      } else if (playerDiningSeatIndex >= 0) {
        cottageActionBtn.textContent = tr.cottage.standDiningPrompt;
        cottageStatusEl.textContent = founderIndoor.isWeirdCookingActive()
          ? tr.cottage.weirdDiningStatus
          : tr.cottage.diningStatus;
      } else if (isUsingToilet) {
        cottageActionBtn.textContent = tr.cottage.standToiletPrompt;
        cottageStatusEl.textContent = tr.cottage.toiletStatus;
      } else if (isTakingBath) {
        cottageActionBtn.textContent = tr.cottage.exitBathPrompt;
        cottageStatusEl.textContent = tr.cottage.bathStatus;
      } else if (nearBed) {
        cottageActionBtn.textContent = tr.cottage.sleepPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearTreadmill) {
        cottageActionBtn.textContent = tr.cottage.runTreadmillPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearMacbook) {
        cottageActionBtn.textContent = tr.cottage.useMacbookPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearSofa) {
        cottageActionBtn.textContent = tr.cottage.sitSofaPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearClockDoor) {
        cottageActionBtn.textContent = tr.cottage.enterBathroomPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearToilet) {
        cottageActionBtn.textContent = tr.cottage.sitToiletPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearBathtub) {
        cottageActionBtn.textContent = tr.cottage.enterBathPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearDiningSeatIndex >= 0) {
        cottageActionBtn.textContent = tr.cottage.sitDiningPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearTv) {
        cottageActionBtn.textContent = interior.isTvOn()
          ? tr.cottage.tvTurnOffPrompt
          : tr.cottage.tvTurnOnPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearIndoorExit) {
        cottageActionBtn.textContent = currentCottageIsBathroom
          ? tr.cottage.exitBathroomPrompt
          : tr.cottage.exitPrompt;
        cottageStatusEl.textContent =
          currentCottageIsBathroom && bathroomShower.isOccupied()
            ? bathroomShower.getActiveActivity() === 'toilet'
              ? tr.cottage.bathroomToilet.toiletOccupiedStatus
              : tr.cottage.bathroomShower.tubOccupiedStatus
            : '';
      } else if (currentCottageIsBathroom && bathroomShower.isOccupied()) {
        cottageActionBtn.textContent = tr.cottage.exitBathroomPrompt;
        cottageStatusEl.textContent =
          bathroomShower.getActiveActivity() === 'toilet'
            ? tr.cottage.bathroomToilet.toiletOccupiedStatus
            : tr.cottage.bathroomShower.tubOccupiedStatus;
      }
    } else if (nearDoor) {
      if (nearDoor.kind === 'rabbitHome' && (nearDoor.homeId || nearDoor.ownerRabbitId)) {
        const lookupKey = nearDoor.homeId ?? nearDoor.ownerRabbitId ?? '';
        const spec = RABBIT_HOME_SPEC_BY_ID[lookupKey];
        const homeLabel = spec
          ? getLocale() === 'zh-TW'
            ? spec.homeNameZh
            : spec.homeNameEn
          : lookupKey;
        cottageActionBtn.textContent = `${tr.cottage.enterRabbitHomePrefix}${homeLabel}${tr.cottage.enterRabbitHomeSuffix}`;
        const activeGathering = homeGathering.getActiveGathering();
        const sep = getLocale() === 'zh-TW' ? '、' : ', ';
        if (activeGathering && spec && activeGathering.homeId === spec.homeId) {
          const actCopy = HOME_GATHERING_COPY[getLocale()].activities[activeGathering.activity];
          const names = homeGathering.getParticipantNames(true);
          cottageStatusEl.textContent = `${actCopy.doorStatusPrefix}${names.join(sep)}`;
        } else {
          const ownerIds = spec?.ownerIds ?? (nearDoor.ownerRabbitId ? [nearDoor.ownerRabbitId] : []);
          const ownerSep = getLocale() === 'zh-TW' ? '、' : ' & ';
          const otherOwners = ownerIds
            .map((oid) => rabbits.find((r) => r.doll.config.id === oid))
            .filter((r): r is RabbitActor => Boolean(r && r !== rabbits[activeIndex]));
          const insideNames = otherOwners
            .filter((r) => r.homeRoutine === 'atHomeInside')
            .map((r) => tr.rabbitNames[r.doll.config.id] ?? r.doll.config.name);
          const yardNames = otherOwners
            .filter((r) => r.homeRoutine === 'atHomeYard')
            .map((r) => tr.rabbitNames[r.doll.config.id] ?? r.doll.config.name);
          if (spec?.homeId === 'oilKingsPalace') {
            cottageStatusEl.textContent =
              getLocale() === 'zh-TW'
                ? '芥花籽油王、花生油王喺黃金宮殿嘆緊靚油同薄荷茶 👑🛢️'
                : 'Canola & Peanut Oil Kings are lounging in the Golden Palace 👑🛢️';
          } else if (otherOwners.length === 0) {
            cottageStatusEl.textContent = '';
          } else if (insideNames.length > 0) {
            cottageStatusEl.textContent = `${insideNames.join(ownerSep)}${tr.cottage.rabbitHomeInsideStatusSuffix}`;
          } else if (yardNames.length > 0) {
            cottageStatusEl.textContent = `${yardNames.join(ownerSep)}${tr.cottage.rabbitHomeYardStatusSuffix}`;
          } else {
            const allNames = otherOwners.map(
              (r) => tr.rabbitNames[r.doll.config.id] ?? r.doll.config.name
            );
            cottageStatusEl.textContent = `${allNames.join(ownerSep)}${tr.cottage.rabbitHomeOutStatusSuffix}`;
          }
        }
      } else if (nearDoor) {
        cottageActionBtn.textContent =
          nearDoor.kind === 'chapel'
            ? tr.cottage.enterChapelPrompt
            : nearDoor.kind === 'gym'
              ? tr.cottage.enterGymPrompt
              : nearDoor.kind === 'office'
                ? tr.cottage.enterOfficePrompt
                : nearDoor.kind === 'mathAcademy'
                  ? tr.cottage.enterMathAcademyPrompt
                  : nearDoor.kind === 'lobby256'
                  ? tr.cottage.enterLobby256Prompt
                  : tr.cottage.enterPrompt;
        const doorStyle = nearDoor.interiorStyle;
        if (
          nearDoor.kind === 'office' &&
          chiefLecture.isLecturingInside()
        ) {
          cottageStatusEl.textContent = tr.chiefLecture.doorOccupiedHint;
        } else if (
          nearDoor.kind === 'cottage' &&
          doorStyle &&
          !founderPatrolEvent.isActive() &&
          founderIndoor.isInCottageStyle(doorStyle)
        ) {
          const spot = founderIndoor.getCurrentSpot();
          cottageStatusEl.textContent =
            spot === 'bedPhone'
              ? tr.founderIndoor.bedOccupiedHint
              : spot === 'treadmill'
                ? tr.founderIndoor.treadmillOccupiedHint
                : spot === 'kitchenDining'
                  ? tr.founderIndoor.kitchenDiningOccupiedHint
                  : spot === 'kitchenWeirdCook'
                    ? tr.founderIndoor.kitchenWeirdCookOccupiedHint
                    : tr.founderIndoor.sofaOccupiedHint;
        } else {
          cottageStatusEl.textContent = '';
        }
      }
    }
  }

  cottageActionBtn.addEventListener('click', handleCottageAction);
  cottageSecondaryBtn?.addEventListener('click', handleGatheringSecondaryAction);

  const STANDARD_BBQ_FOODS: BbqFoodId[] = ['marshmallow', 'sausage', 'corn', 'carrot', 'sweetPotato'];
  let selectedBbqFood: BbqFoodId = 'marshmallow';
  const caughtFishColors = new Map<string, string[]>();
  let isRoasting = false;
  const PLAYER_BBQ_EAT_DURATION = 3.8;
  let playerBbqSeatIndex = -1;
  let playerBbqEatTimer = 0;
  let playerBbqCloudTimer = 0;
  let lastCookedBbqItemId: string | null = null;
  let prevNearBbq = false;
  let playerSpinnerSeatIndex = -1;
  let playerSpinnerKnockedTimer = 0;
  let playerSpinnerCloudTimer = 0;
  let nearSpinner = false;
  let isSpinKeyHeld = false;
  let spinnerHudRefreshTimer = 0;
  let playerSwingSeatIndex = -1;
  let nearSitSwingIndex = -1;
  let nearPushSwingIndex = -1;
  let playerSwingPushTimer = 0;
  let swingHudRefreshTimer = 0;
  const swingLineCooldowns = [0, 0];
  const swingWasLooping = [false, false];
  let playerSeesawSeatIndex = -1;
  let nearSitSeesawIndex = -1;
  let seesawHudRefreshTimer = 0;
  const seesawLineCooldowns = [0, 0];
  let playerPlazaBenchSeatIndex = -1;
  let playerAuroraBedIndex = -1;
  let playerAuroraBedTimer = 0;
  let nearAuroraBedIndex = -1;
  const AURORA_FIRST_PERSON_DELAY = 2.5;
  const auroraCinemaCamPos = new THREE.Vector3();
  const auroraCinemaLookAt = new THREE.Vector3();
  let playerPlazaBenchSleeping = false;
  let nearPlazaBench = false;
  let playerBenchCloudTimer = 0;
  let playerBalloonCloudTimer = 0;
  let playerFounderGreetCloudTimer = 0;
  let playerFounderBotherTimer = 0;
  let plazaBenchHudRefreshTimer = 0;
  let dizzyVignetteAngle = 0;
  let nearBbq = false;
  let roastElapsed = 0;
  let roastReadyShown = false;

  // Christmas stall mulled wine state
  let nearMulledWineStall = false;
  let playerMulledWineState: 'none' | 'waiting' | 'drinking' = 'none';
  let playerMulledWinePourTimer = 0;
  let mulledWineHudRefreshTimer = 0;

  // Boutique clothing stall state (buy clothes when a rabbit is staffing the stall)
  let nearClothingStall = false;
  let nearNightMarketDart = false;
  let nearNightMarketBoba = false;
  let nearSnowPiano = false;
  let nearIceCreamTruck = false;
  const iceCreamServingPos = new THREE.Vector3();

  function triggerNightMarketAction(): void {
    const active = rabbits[activeIndex];
    const isZh = getLocale() === 'zh-TW';
    if (nearNightMarketDart) {
      active.doll.root.rotation.y = village.nightMarket.dartYaw;
      if (active.isGrounded) {
        active.verticalVelocity = 3.2;
        active.isGrounded = false;
      }
      const res = village.nightMarket.throwDart();
      if (res.hit) {
        sfxSystem.playShove();
        if (res.cleared) {
          sfxSystem.playUiChime();
          active.dialogueCloud.showTemporaryLine(
            isZh
              ? '全中大滿貫！台式夜市飛鏢王係我！🏆🎯🎈'
              : 'FULL CLEAR!! Night Market Dart Champion! 🏆🎯🎈',
            4.2
          );
        } else {
          active.dialogueCloud.showTemporaryLine(
            isZh
              ? `中咗！射爆氣球！（${res.poppedCount}/${res.totalCount}）🎯🎈`
              : `Bullseye! Popped a balloon! (${res.poppedCount}/${res.totalCount}) 🎯🎈`,
            3.2
          );
        }
      } else {
        sfxSystem.playUiChime();
        active.dialogueCloud.showTemporaryLine(
          isZh ? '老闆換咗一板全新氣球，再嚟掟過！🎈🎯' : 'Fresh board of balloons ready—throw again! 🎈🎯',
          3.0
        );
      }
    } else if (nearNightMarketBoba) {
      active.doll.root.rotation.y = village.nightMarket.bobaYaw;
      if (active.isGrounded) {
        active.verticalVelocity = 3.0;
        active.isGrounded = false;
      }
      village.nightMarket.buyBoba();
      sfxSystem.playUiChime();
      startRabbitWalkTreat(active, 'boba', 42);
      const added = inventory.addItem(active.doll.config.id, 'food_bubble_tea', 1);
      updateInventoryHud();
      backpackModal.refresh();
      active.dialogueCloud.showTemporaryLine(
        added
          ? isZh
            ? '買咗一杯台式黑糖珍珠奶茶！拎住一路行一路飲超爽～ 🧋✨'
            : 'Bought brown-sugar boba milk tea! Sipping as I stroll~ 🧋✨'
          : isZh
            ? '背包滿咗，直接拎住黑糖珍珠奶茶一路行一路飲～ 🧋💛'
            : 'Backpack’s full—holding this fresh boba to sip on my walk~ 🧋💛',
        4.0
      );
    } else if (nearSnowPiano) {
      active.doll.root.rotation.y = village.snowPianoYaw;
      village.triggerSnowPianoPlay();
      sfxSystem.playUiChime();
      active.dialogueCloud.showTemporaryLine(
        isZh
          ? '喺雪地入面彈三角鋼琴，配住飄雪好浪漫呀～ 🎹❄️✨'
          : 'Playing the grand piano in the falling snow feels like a movie~ 🎹❄️✨',
        4.2
      );
    } else if (nearIceCreamTruck && iceCreamTruck.isSelling()) {
      active.doll.root.rotation.y = iceCreamTruck.getFaceWindowYaw();
      if (active.isGrounded) {
        active.verticalVelocity = 3.0;
        active.isGrounded = false;
      }
      sfxSystem.playUiChime();
      startRabbitWalkTreat(active, 'iceCream', 40);
      const added = inventory.addItem(active.doll.config.id, 'food_ice_cream', 1);
      updateInventoryHud();
      backpackModal.refresh();
      const seller = iceCreamTruck.getOperator();
      if (seller) {
        seller.dialogueCloud.showTemporaryLine(
          isZh
            ? '多謝幫襯！新鮮軟雪糕拎住一路行一路食，小心唔好溶呀～ 🍦💛'
            : 'Thanks for stopping by! Enjoy your fresh soft-serve as you stroll~ 🍦💛',
          3.8
        );
      }
      active.dialogueCloud.showTemporaryLine(
        added
          ? isZh
            ? '買咗一杯雪糕車軟雪糕！拎住一路行一路食又香又滑～ 🍦✨'
            : 'Got a fresh soft-serve cone! Strolling and eating before it melts~ 🍦✨'
          : isZh
            ? '背包滿咗，直接拎住香滑軟雪糕一路散步一路食～ 🍦💛'
            : 'Backpack’s full—enjoying this soft-serve cone as I walk~ 🍦💛',
        4.0
      );
    }
  }
  nightMarketActionBtn.addEventListener('click', () => triggerNightMarketAction());
  let activeClothingStallSeller: RabbitActor | null = null;
  let clothingStallHudRefreshTimer = 0;

  // Village pond fishing & duck feeding state
  let isFishing = false;
  let nearPond = false;
  let playerPondSpotIndex = -1;
  let fishingPhase: 'waiting' | 'bite' | 'caught' | 'empty' = 'waiting';
  let fishingPhaseTimer = 0;
  let lastCaughtLabel = '';
  let playerFeedTimer = 0;
  let pondToastTimer = 0;
  let pondToastText = '';
  let playerPondCloudTimer = 0;

  let isDriving = false;
  let nearCar = false;
  let drivenCarKind: 'car' | 'lambo' | null = null;
  let nearCarKind: 'car' | 'lambo' | null = null;
  const getDrivenCar = () => (drivenCarKind === 'lambo' ? lambo : car);
  let honkBannerTimer = 0;

  function buildRingRoadWaypoints(
    count: number,
    radialOffset: number,
    direction: 1 | -1
  ): THREE.Vector3[] {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      // Start at south (PI/2) right in front of the roadside parking lot
      const theta = Math.PI / 2 + direction * (i / count) * Math.PI * 2;
      const p = sampleRingRoadPoint(theta, radialOffset);
      pts.push(new THREE.Vector3(p.x, 0, p.z));
    }
    return pts;
  }

  function findNextWaypointIndex(pos: THREE.Vector3, waypoints: THREE.Vector3[]): number {
    let bestIdx = 0;
    let bestDist = Infinity;
    waypoints.forEach((wp, i) => {
      const d = Math.hypot(wp.x - pos.x, wp.z - pos.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = (i + 1) % waypoints.length;
      }
    });
    return bestIdx;
  }

  // Autonomous NPC car driving state: normal bunnies stick to the outer ring road,
  // while mischievous bunnies (like 訓覺兔 bluebell!) recklessly cut straight into the town center!
  const RECKLESS_DRIVER_IDS = new Set(['bluebell', 'willow', 'bean', 'chloe']);
  const TOWN_CENTER_RECKLESS_WAYPOINTS: THREE.Vector3[] = [
    new THREE.Vector3(0, 0, 34),
    new THREE.Vector3(0, 0, 14),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-12, 0, -2),
    new THREE.Vector3(-6, 0, 7),
    new THREE.Vector3(9, 0, 0),
    new THREE.Vector3(11, 0, -7),
    new THREE.Vector3(0, 0, -14),
    new THREE.Vector3(-10, 0, -8),
    new THREE.Vector3(4, 0, 8),
    new THREE.Vector3(0, 0, 24),
  ];

  function isRecklessDriver(actor: RabbitActor): boolean {
    return RECKLESS_DRIVER_IDS.has(actor.doll.config.id);
  }

  const CAR_LOOP_WAYPOINTS = buildRingRoadWaypoints(24, 1.35, 1);
  const heartieActor = rabbits.find((r) => r.doll.config.id === 'heartie') ?? null;
  const STALL_CRASH_WAYPOINT = new THREE.Vector3(CHRISTMAS_STALL.x, 0, CHRISTMAS_STALL.z);
  let npcDriver: RabbitActor | null = null;
  let npcCarReckless = false;
  let npcCarStallTarget = false;
  let npcCarReturningToPark = false;
  let npcDriveTimer = 0;
  let npcDriveCooldown = 12.0;
  let npcWaypointIndex = 0;
  let npcHonkTimer = 3.2;

  function isVehicleAwayFromParking(kind: VehicleKind): boolean {
    const spot = village.parkingSpots[kind];
    const pos = getVehicleRoot(kind).position;
    return Math.hypot(pos.x - spot.x, pos.z - spot.z) > 7.5;
  }

  function isActorFreeForLampRepair(actor: RabbitActor): boolean {
    if (rabbits[activeIndex] === actor) return false;
    if (chiefLecture.isActiveFor(actor)) return false;
    return (
      !actor.staysAtHome &&
      actor.homeRoutine === 'out' &&
      actor.indoorRoom === null &&
      !actor.isWalkingToIndoorDoor &&
      !actor.photoPoseActive &&
      !actor.talkingToPlayer &&
      !actor.giftingWithPlayer &&
      actor.giftReactionTimer <= 0 &&
      actor.interactionMode === 'none' &&
      !actor.inRingMatch &&
      actor.bbqState === 'none' &&
      actor.plazaBenchState === 'none' &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      !actor.isRepairingLamp &&
      !actor.isLaunchingFireworks &&
      !boatReturn.isActiveFor(actor) &&
      !actor.isReplacingBbqFood &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      !actor.isInFounderPatrolEvent &&
      !actor.clothingStallServingPlayer &&
      !actor.clothingStallServingLeung &&
      actor.vehicleTransition === null &&
      actor.knockedDownTimer <= 0
    );
  }

  function isActorFreeForBbqReplace(actor: RabbitActor): boolean {
    if (rabbits[activeIndex] === actor) return false;
    return (
      !actor.staysAtHome &&
      actor.homeRoutine === 'out' &&
      actor.indoorRoom === null &&
      !actor.isWalkingToIndoorDoor &&
      !actor.photoPoseActive &&
      !actor.talkingToPlayer &&
      !actor.giftingWithPlayer &&
      actor.giftReactionTimer <= 0 &&
      actor.interactionMode === 'none' &&
      !actor.inRingMatch &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      !actor.isRepairingLamp &&
      !actor.isLaunchingFireworks &&
      !actor.isReplacingBbqFood &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      !actor.isInFounderPatrolEvent &&
      !actor.clothingStallServingPlayer &&
      !actor.clothingStallServingLeung &&
      actor.vehicleTransition === null &&
      actor.knockedDownTimer <= 0
    );
  }

  function isActorFreeForBalloonFireworks(actor: RabbitActor): boolean {
    if (rabbits[activeIndex] === actor) return false;
    if (chiefLecture.isActiveFor(actor)) return false;
    if (balloonRiders.has(actor)) return false;
    return (
      !actor.staysAtHome &&
      actor.homeRoutine === 'out' &&
      actor.indoorRoom === null &&
      !actor.isWalkingToIndoorDoor &&
      !actor.photoPoseActive &&
      !actor.chapelDutyActive &&
      !actor.talkingToPlayer &&
      !actor.giftingWithPlayer &&
      actor.giftReactionTimer <= 0 &&
      actor.interactionMode === 'none' &&
      !actor.inRingMatch &&
      actor.bbqState === 'none' &&
      actor.plazaBenchState === 'none' &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      !actor.isRepairingLamp &&
      !actor.isLaunchingFireworks &&
      !boatReturn.isActiveFor(actor) &&
      !actor.isReplacingBbqFood &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      !actor.isInFounderPatrolEvent &&
      !actor.isInDojoRaidEvent &&
      !actor.isOnPicnic &&
      !actor.clothingStallServingPlayer &&
      !actor.clothingStallServingLeung &&
      actor.vehicleTransition === null &&
      actor.knockedDownTimer <= 0
    );
  }

  /**
   * Eligibility for launching balloon fireworks:
   * - Never picks 結B (`groom`), 婚B (`bride`), 聖誕兔 (`noel`), or Say my name (`chloe`).
   * - Otherwise allows outdoor rabbits even if they are currently doing another routine (BBQ, bench,
   *   park, pond, lamp repair, walking to a door, etc.) — they drop what they're doing to launch!
   */
  function canStartBalloonFireworks(actor: RabbitActor): boolean {
    if (rabbits[activeIndex] === actor) return false;
    const id = actor.doll.config.id;
    if (id === 'groom' || id === 'bride' || id === 'noel' || id === 'chloe') return false;
    if (chiefLecture.isActiveFor(actor)) return false;
    if (balloonRiders.has(actor)) return false;
    return (
      !actor.staysAtHome &&
      actor.homeRoutine === 'out' &&
      actor.indoorRoom === null &&
      !actor.photoPoseActive &&
      !actor.talkingToPlayer &&
      !actor.giftingWithPlayer &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      !actor.isOnHotAirBalloon &&
      !actor.isOnFerrisWheel &&
      !actor.isOnBoatTrip &&
      !actor.isLaunchingFireworks &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      !actor.isInFounderPatrolEvent &&
      !actor.clothingStallServingPlayer &&
      !actor.clothingStallServingLeung &&
      actor.vehicleTransition === null &&
      actor.knockedDownTimer <= 0
    );
  }

  function isHeartieFreeForValet(): boolean {
    if (!heartieActor) return false;
    if (rabbits[activeIndex] === heartieActor) return false;
    return (
      !heartieActor.staysAtHome &&
      heartieActor.indoorRoom === null &&
      !heartieActor.isWalkingToIndoorDoor &&
      !heartieActor.photoPoseActive &&
      !heartieActor.talkingToPlayer &&
      !heartieActor.giftingWithPlayer &&
      heartieActor.giftReactionTimer <= 0 &&
      heartieActor.interactionMode === 'none' &&
      !heartieActor.inRingMatch &&
      heartieActor.bbqState === 'none' &&
      heartieActor.plazaBenchState === 'none' &&
      !heartieActor.isNpcDriving &&
      !heartieActor.isNpcBiking &&
      !heartieActor.isOnBus &&
      !heartieActor.isRepairingLamp &&
      !heartieActor.isInStallEvent &&
      heartieActor.vehicleTransition === null
    );
  }

  function isActorFreeToGoIndoors(actor: RabbitActor): boolean {
    if (rabbits[activeIndex] === actor) return false;
    if (chiefLecture.isActiveFor(actor)) return false;
    if (ferrisProposal.phase !== 'idle' && actor === ferrisProposal.chunchun) return false;
    return (
      !actor.staysAtHome &&
      actor.homeRoutine === 'out' &&
      actor.indoorRoom === null &&
      !actor.isWalkingToIndoorDoor &&
      !actor.photoPoseActive &&
      !actor.chapelDutyActive &&
      !actor.talkingToPlayer &&
      !actor.giftingWithPlayer &&
      actor.giftReactionTimer <= 0 &&
      actor.interactionMode === 'none' &&
      !actor.inRingMatch &&
      actor.bbqState === 'none' &&
      actor.parkState === 'none' &&
      actor.pondState === 'none' &&
      actor.mulledWineState === 'none' &&
      actor.clothingStallState === 'none' &&
      actor.plazaBenchState === 'none' &&
      actor.treatShopState === 'none' &&
      actor.walkTreatKind === null &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      !actor.isRepairingLamp &&
      !actor.isLaunchingFireworks &&
      !actor.isReplacingBbqFood &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      !actor.isInFounderPatrolEvent &&
      !actor.isInDojoRaidEvent &&
      !actor.isOnPicnic &&
      !actor.clothingStallServingPlayer &&
      !actor.clothingStallServingLeung &&
      actor.vehicleTransition === null &&
      actor.knockedDownTimer <= 0 &&
      actor.flyTimer <= 0 &&
      actor.kungfuPose === 'none' &&
      actor.laiseeTimer <= 0
    );
  }

  /**
   * Eligibility for Village Chief 吊頸兔 (`bean`) catching & lecturing 訓覺兔 (`bluebell`):
   * Allows pulling them out of casual outdoor ambient activities (plaza bench naps, BBQ, pond,
   * park, stall browsing, or walking toward a door) so the chase & lecture reliably appear!
   */
  function canStartChiefLectureActor(actor: RabbitActor): boolean {
    if (rabbits[activeIndex] === actor) return false;
    if (chiefLecture.isActiveFor(actor)) return false;
    if (ferrisProposal.phase !== 'idle' && actor === ferrisProposal.chunchun) return false;
    if (balloonRiders.has(actor)) return false;
    return (
      !actor.staysAtHome &&
      actor.homeRoutine === 'out' &&
      (actor.indoorRoom === null || actor.indoorRoom === 'office') &&
      !actor.photoPoseActive &&
      !actor.chapelDutyActive &&
      !actor.talkingToPlayer &&
      !actor.giftingWithPlayer &&
      actor.giftReactionTimer <= 0 &&
      !actor.inRingMatch &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      !actor.isOnHotAirBalloon &&
      !actor.isOnFerrisWheel &&
      !actor.isOnBoatTrip &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      !actor.isInFounderPatrolEvent &&
      !actor.isInDojoRaidEvent &&
      !actor.isOnPicnic &&
      !actor.clothingStallServingPlayer &&
      !actor.clothingStallServingLeung &&
      actor.vehicleTransition === null &&
      actor.knockedDownTimer <= 0 &&
      actor.flyTimer <= 0
    );
  }

  type ValetPhase = 'route' | 'lineup' | 'reverse';
  const valetPhaseByVehicle: Record<VehicleKind, ValetPhase> = {
    car: 'route',
    lambo: 'route',
    bike: 'route',
    bus: 'route',
  };

  function getValetReturnWaypoint(
    kind: VehicleKind,
    pos: THREE.Vector3,
    currentYaw: number,
    loopWaypoints: THREE.Vector3[],
    currentLoopIdx: number
  ): {
    target: THREE.Vector3;
    nextLoopIdx: number;
    nearBay: boolean;
    reverse: boolean;
    parkYaw: number;
  } {
    const spot = village.parkingSpots[kind];
    const bayTarget = new THREE.Vector3(spot.x, 0, spot.z);
    const distToBay = Math.hypot(pos.x - spot.x, pos.z - spot.z);
    const phase = valetPhaseByVehicle[kind];

    // Stage 3: Reverse carefully back into the painted parking bay!
    if (phase === 'reverse') {
      const parkedInBay =
        distToBay < 1.25 ||
        (pos.z >= spot.z - 0.35 && Math.abs(pos.x - spot.x) < 1.6);
      return {
        target: bayTarget,
        nextLoopIdx: currentLoopIdx,
        nearBay: parkedInBay,
        reverse: true,
        parkYaw: spot.yaw,
      };
    }

    // Staging apron directly in front (north) of the bay + forward pull-up point facing North
    const apronTarget = new THREE.Vector3(spot.x, 0, spot.z - 7.8);
    const lineupTarget = new THREE.Vector3(spot.x, 0, spot.z - 12.8);
    const yawDiffToNorth = Math.abs(
      Math.atan2(Math.sin(spot.yaw - currentYaw), Math.cos(spot.yaw - currentYaw))
    );

    // Stage 2: Pull forward North past the bay entrance so nose faces out & rear aligns with the bay
    if (phase === 'lineup') {
      const distToLineup = Math.hypot(pos.x - lineupTarget.x, pos.z - lineupTarget.z);
      const linedUp =
        (pos.z < spot.z - 6.6 && Math.abs(pos.x - spot.x) < 3.0 && yawDiffToNorth < 0.55) ||
        distToLineup < 2.2;
      if (linedUp) {
        valetPhaseByVehicle[kind] = 'reverse';
        return {
          target: bayTarget,
          nextLoopIdx: currentLoopIdx,
          nearBay: false,
          reverse: true,
          parkYaw: spot.yaw,
        };
      }
      return {
        target: lineupTarget,
        nextLoopIdx: currentLoopIdx,
        nearBay: false,
        reverse: false,
        parkYaw: spot.yaw,
      };
    }

    // Stage 1: Follow the ring road to the south parking lot entrance, then head to the bay apron
    const distToApron = Math.hypot(pos.x - apronTarget.x, pos.z - apronTarget.z);
    if (distToApron < 4.2 || (distToBay < 12.5 && pos.z > 37.5)) {
      valetPhaseByVehicle[kind] = 'lineup';
      return {
        target: lineupTarget,
        nextLoopIdx: currentLoopIdx,
        nearBay: false,
        reverse: false,
        parkYaw: spot.yaw,
      };
    }
    if (distToApron < 18.5 && pos.z > 28.0) {
      return {
        target: apronTarget,
        nextLoopIdx: currentLoopIdx,
        nearBay: false,
        reverse: false,
        parkYaw: spot.yaw,
      };
    }
    const idx = currentLoopIdx % loopWaypoints.length;
    const wp = loopWaypoints[idx];
    const nextIdx =
      Math.hypot(wp.x - pos.x, wp.z - pos.z) < 4.0 ? (idx + 1) % loopWaypoints.length : idx;
    return {
      target: loopWaypoints[nextIdx],
      nextLoopIdx: nextIdx,
      nearBay: false,
      reverse: false,
      parkYaw: spot.yaw,
    };
  }

  function snapVehicleToParkingBay(kind: VehicleKind): void {
    const spot = village.parkingSpots[kind];
    const vRoot = getVehicleRoot(kind);
    vRoot.position.set(spot.x, getTerrainHeight(spot.x, spot.z), spot.z);
    vRoot.rotation.y = spot.yaw;
  }

  // --- Vintage Pastel Bicycle (exempt from ring-road-only rule: roams freely through village & lanes!) ---
  const BIKE_LOOP_WAYPOINTS: THREE.Vector3[] = [
    new THREE.Vector3(0, 0, 42),
    new THREE.Vector3(0, 0, 22),
    new THREE.Vector3(-8, 0, 8),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(13, 0, 0),
    new THREE.Vector3(8, 0, -13),
    new THREE.Vector3(0, 0, -24),
    new THREE.Vector3(-12, 0, -10),
    new THREE.Vector3(-21, 0, 4),
    new THREE.Vector3(-18, 0, 28),
    new THREE.Vector3(20, 0, 36),
    new THREE.Vector3(38, 0, 12),
    new THREE.Vector3(30, 0, -28),
    new THREE.Vector3(-24, 0, -30),
  ];
  let isBiking = false;
  let nearBike = false;
  let bellBannerTimer = 0;
  let npcBiker: RabbitActor | null = null;
  let npcBikeReturningToPark = false;
  let npcBikeTimer = 0;
  let npcBikeCooldown = 16.0;
  let npcBikeWaypointIdx = 0;
  let npcBellTimer = 3.5;

  // --- Multi-Bunny Pastel Tour Bus (1 Driver + up to 4 Passenger Bunnies!) ---
  const BUS_LOOP_WAYPOINTS = buildRingRoadWaypoints(24, -1.25, -1);
  let npcBusReckless = false;
  let npcBusStallTarget = false;
  let npcBusReturningToPark = false;
  let playerBusRole: 'none' | 'driver' | 'passenger' = 'none';
  let playerBusSeatIndex = -1;
  let nearBus = false;
  let busHonkTimer = 0;
  let playerSlidePhase: 'none' | 'climbing' | 'sliding' = 'none';
  let playerSlideProgress = 0;
  let playerSlideCooldown = 0;
  const busPassengerSeats: Array<RabbitActor | null> = [null, null, null, null];
  let npcBusDriver: RabbitActor | null = null;
  let npcBusTimer = 0;
  let npcBusCooldown = 22.0;
  let npcBusWaypointIdx = 0;
  let npcBusHonkTimer = 4.0;

  // --- Unified Vehicle Mount / Dismount Animation Helpers ---
  const _tmpWorldPos = new THREE.Vector3();
  const _tmpWorldQuat = new THREE.Quaternion();
  const _tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  function getVehicleRoot(kind: VehicleKind): THREE.Group {
    if (kind === 'car') return car.root;
    if (kind === 'lambo') return lambo.root;
    if (kind === 'bike') return bike.root;
    return bus.root;
  }

  function getSeatObject(kind: VehicleKind, role: 'driver' | 'passenger', seatIndex: number): THREE.Group {
    if (kind === 'car') return car.driverSeat;
    if (kind === 'lambo') return lambo.driverSeat;
    if (kind === 'bike') return bike.riderSeat;
    if (role === 'driver') return bus.driverSeat;
    return bus.passengerSeats[Math.max(0, Math.min(bus.passengerSeats.length - 1, seatIndex))];
  }

  function getSeatLocalOffsetY(actor: RabbitActor): number {
    return -actor.doll.getSeatedRootOffset();
  }

  function getSeatWorldPositionForActor(
    kind: VehicleKind,
    role: 'driver' | 'passenger',
    seatIndex: number,
    actor: RabbitActor,
    out: THREE.Vector3
  ): THREE.Vector3 {
    const seatObj = getSeatObject(kind, role, seatIndex);
    seatObj.updateWorldMatrix(true, false);
    return seatObj.localToWorld(out.set(0, getSeatLocalOffsetY(actor), 0));
  }

  function getBoardingSidePos(kind: VehicleKind, role: 'driver' | 'passenger', seatIndex: number): THREE.Vector3 {
    const vRoot = getVehicleRoot(kind);
    let localX = -1.85;
    let localZ = 0;
    if (kind === 'bike') {
      localX = -1.35;
      localZ = -0.15;
    } else if (kind === 'bus') {
      if (role === 'driver') {
        localX = -2.25;
        localZ = 1.45;
      } else {
        localX = seatIndex === 1 ? -2.25 : 2.25;
        localZ = seatIndex === 0 ? 1.45 : seatIndex === 3 ? -1.3 : 0.1;
      }
    }
    const pos = new THREE.Vector3(localX, 0, localZ)
      .applyQuaternion(vRoot.quaternion)
      .add(vRoot.position);
    pos.y = getTerrainHeight(pos.x, pos.z);
    return pos;
  }

  function getSafeDismountPositions(
    kind: VehicleKind,
    role: 'driver' | 'passenger',
    seatIndex: number,
    isPlayer: boolean
  ): { landPos: THREE.Vector3; walkAwayPos: THREE.Vector3; faceYaw: number } {
    const vRoot = getVehicleRoot(kind);
    let sideSign = -1;
    let baseDist = 2.85;
    let localZ = 0;
    if (kind === 'bike') {
      sideSign = -1;
      baseDist = 2.25;
      localZ = -0.15;
    } else if (kind === 'car' || kind === 'lambo') {
      sideSign = -1;
      baseDist = kind === 'lambo' ? 2.95 : 2.85;
      localZ = -0.1;
    } else {
      baseDist = 3.35;
      if (role === 'driver') {
        sideSign = -1;
        localZ = 1.45;
      } else {
        sideSign = seatIndex % 2 === 0 ? 1 : -1;
        localZ = seatIndex === 0 ? 1.45 : seatIndex === 3 ? -1.3 : 0.1;
      }
    }

    const extraWalk = isPlayer ? 1.55 : 3.2;
    const landPos = new THREE.Vector3(sideSign * baseDist, 0, localZ)
      .applyQuaternion(vRoot.quaternion)
      .add(vRoot.position);
    resolveCircleCollisions(landPos, 0.55, village.colliders);
    landPos.y = getTerrainHeight(landPos.x, landPos.z);

    const walkAwayPos = new THREE.Vector3(sideSign * (baseDist + extraWalk), 0, localZ + (isPlayer ? 0 : (Math.random() - 0.5) * 1.4))
      .applyQuaternion(vRoot.quaternion)
      .add(vRoot.position);
    walkAwayPos.x = THREE.MathUtils.clamp(walkAwayPos.x, -72, 72);
    walkAwayPos.z = THREE.MathUtils.clamp(walkAwayPos.z, -72, 72);
    resolveCircleCollisions(walkAwayPos, 0.55, village.colliders);
    walkAwayPos.y = getTerrainHeight(walkAwayPos.x, walkAwayPos.z);

    const dx = walkAwayPos.x - landPos.x;
    const dz = walkAwayPos.z - landPos.z;
    const faceYaw = Math.hypot(dx, dz) > 0.05 ? Math.atan2(dx, dz) : vRoot.rotation.y;
    return { landPos, walkAwayPos, faceYaw };
  }

  function isSeatReservedOrTaken(kind: VehicleKind, role: 'driver' | 'passenger', seatIndex: number, ignoreActor?: RabbitActor): boolean {
    if (kind === 'car') {
      if ((isDriving && drivenCarKind === 'car') || npcDriver) return true;
    } else if (kind === 'lambo') {
      if ((isDriving && drivenCarKind === 'lambo') || balloonCouple.isCoupleDrivingLambo()) return true;
    } else if (kind === 'bike') {
      if (isBiking || npcBiker) return true;
    } else if (kind === 'bus') {
      if (role === 'driver' && (playerBusRole === 'driver' || npcBusDriver)) return true;
      if (role === 'passenger' && (seatIndex < 0 || seatIndex >= busPassengerSeats.length || busPassengerSeats[seatIndex] !== null)) {
        return true;
      }
    }
    for (const r of rabbits) {
      if (r === ignoreActor) continue;
      const tr = r.vehicleTransition;
      if (!tr) continue;
      if ((tr.phase === 'walkingTo' || tr.phase === 'boarding') && tr.vehicle === kind && tr.seatRole === role && tr.seatIndex === seatIndex) {
        return true;
      }
    }
    return false;
  }

  function getBusPassengerCount(): number {
    let count = 0;
    for (const p of busPassengerSeats) {
      if (p) count++;
    }
    return count;
  }

  function findOpenBusPassengerSeat(ignoreActor?: RabbitActor): number {
    for (let i = 0; i < busPassengerSeats.length; i++) {
      if (!isSeatReservedOrTaken('bus', 'passenger', i, ignoreActor)) {
        return i;
      }
    }
    return -1;
  }

  function startBoarding(
    actor: RabbitActor,
    vehicle: VehicleKind,
    seatRole: 'driver' | 'passenger',
    seatIndex: number,
    isPlayer: boolean,
    skipWalkTo = false
  ): void {
    if (
      !isPlayer &&
      (actor.talkingToPlayer || actor.giftingWithPlayer || actor.giftReactionTimer > 0)
    ) {
      return;
    }
    cancelNpcBbq(actor);
    cancelNpcPark(actor);
    cancelNpcPond(actor);
    cancelNpcPlazaBench(actor, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
    actor.doll.setRoastingFood(null);
    actor.knockedDownTimer = 0;
    actor.laiseeTimer = 0;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;

    const sidePos = getBoardingSidePos(vehicle, seatRole, seatIndex);
    const distToSide = Math.hypot(
      actor.doll.root.position.x - sidePos.x,
      actor.doll.root.position.z - sidePos.z
    );
    const shouldWalk = !skipWalkTo && distToSide > 2.2;
    if (vehicle === 'lambo') {
      lambo.fitDriverSeat(actor.doll.config.scale ?? 1);
    }
    getSeatWorldPositionForActor(vehicle, seatRole, seatIndex, actor, _tmpWorldPos);
    const vRoot = getVehicleRoot(vehicle);

    const isHeartieToBus = actor === heartieActor && vehicle === 'bus';
    actor.vehicleTransition = {
      phase: shouldWalk ? 'walkingTo' : 'boarding',
      vehicle,
      seatRole,
      seatIndex,
      progress: 0,
      duration: vehicle === 'bike' ? 0.42 : vehicle === 'car' || vehicle === 'lambo' ? 0.45 : 0.5,
      startPos: actor.doll.root.position.clone(),
      startYaw: actor.doll.root.rotation.y,
      endPos: _tmpWorldPos.clone(),
      endYaw: vRoot.rotation.y,
      walkAwayTarget: new THREE.Vector3(),
      hopHeight: vehicle === 'bike' ? 0.65 : vehicle === 'car' || vehicle === 'lambo' ? 0.85 : 1.05,
      isPlayer,
      timer: shouldWalk ? (isHeartieToBus ? 18.0 : 12.0) : 1.0,
    };
    if (isPlayer) {
      actor.doll.setSelected(false);
    }
  }

  function completeBoarding(actor: RabbitActor): void {
    const tr = actor.vehicleTransition;
    if (!tr) return;
    actor.vehicleTransition = null;

    if (tr.vehicle === 'lambo') {
      lambo.fitDriverSeat(actor.doll.config.scale ?? 1);
    }
    const seatObj = getSeatObject(tr.vehicle, tr.seatRole, tr.seatIndex);
    seatObj.add(actor.doll.root);
    actor.doll.root.position.set(0, getSeatLocalOffsetY(actor), 0);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;

    if (tr.isPlayer) {
      actor.doll.setSelected(false);
      if (tr.vehicle === 'car' || tr.vehicle === 'lambo') {
        isDriving = true;
        drivenCarKind = tr.vehicle;
        updateCarHudText();
      } else if (tr.vehicle === 'bike') {
        isBiking = true;
        updateBikeHudText();
      } else if (tr.vehicle === 'bus') {
        actor.isOnBus = true;
        playerBusRole = tr.seatRole;
        if (tr.seatRole === 'passenger') {
          playerBusSeatIndex = tr.seatIndex;
          busPassengerSeats[tr.seatIndex] = actor;
          // If nobody is driving the bus yet, invite a nearby bunny to chauffeur the player!
          if (!npcBusDriver) {
            summonNpcBusDriver();
          }
        } else {
          playerBusSeatIndex = -1;
          boardNearbyBunniesOntoBus(4);
        }
        updateBusHudText();
      }
      return;
    }

    // NPC completed boarding
    if (tr.vehicle === 'car') {
      npcDriver = actor;
      actor.isNpcDriving = true;
      npcCarReturningToPark = actor === heartieActor && isVehicleAwayFromParking('car');
      valetPhaseByVehicle.car = 'route';
      npcCarReckless = !npcCarReturningToPark && (isRecklessDriver(actor) || Math.random() < 0.08);
      npcCarStallTarget =
        npcCarReckless &&
        npcStallCrashCooldown <= 0 &&
        village.christmasStall.canSmash() &&
        Math.random() < 0.14;
      npcDriveTimer = npcCarReturningToPark
        ? 42
        : npcCarReckless
          ? 16 + Math.random() * 6
          : 12 + Math.random() * 5;
      npcHonkTimer = npcCarReckless ? 2.0 + Math.random() * 1.5 : 2.8 + Math.random() * 2.5;
      const route = npcCarReckless ? TOWN_CENTER_RECKLESS_WAYPOINTS : CAR_LOOP_WAYPOINTS;
      npcWaypointIndex = findNextWaypointIndex(car.root.position, route);
      const lines = npcCarReturningToPark
        ? t().car.valetReturnLines
        : npcCarReckless
          ? t().car.recklessDriveLines
          : t().car.npcDriveLines;
      actor.dialogueCloud.showTemporaryLine(lines[Math.floor(Math.random() * lines.length)], 5.5);
    } else if (tr.vehicle === 'bike') {
      npcBiker = actor;
      actor.isNpcBiking = true;
      npcBikeReturningToPark = actor === heartieActor && isVehicleAwayFromParking('bike');
      valetPhaseByVehicle.bike = 'route';
      npcBikeTimer = npcBikeReturningToPark ? 40 : 10 + Math.random() * 5;
      npcBellTimer = 2.6 + Math.random() * 2.5;
      npcBikeWaypointIdx = findNextWaypointIndex(
        bike.root.position,
        npcBikeReturningToPark ? CAR_LOOP_WAYPOINTS : BIKE_LOOP_WAYPOINTS
      );
      const lines = npcBikeReturningToPark ? t().car.valetReturnLines : t().bike.npcRideLines;
      actor.dialogueCloud.showTemporaryLine(lines[Math.floor(Math.random() * lines.length)], 5.0);
    } else if (tr.vehicle === 'bus') {
      actor.isOnBus = true;
      if (tr.seatRole === 'driver') {
        npcBusDriver = actor;
        npcBusReturningToPark =
          playerBusRole !== 'passenger' && actor === heartieActor && isVehicleAwayFromParking('bus');
        valetPhaseByVehicle.bus = 'route';
        npcBusReckless = !npcBusReturningToPark && (isRecklessDriver(actor) || Math.random() < 0.08);
        npcBusStallTarget =
          npcBusReckless &&
          npcStallCrashCooldown <= 0 &&
          village.christmasStall.canSmash() &&
          Math.random() < 0.14;
        npcBusTimer = npcBusReturningToPark
          ? 46
          : npcBusReckless
            ? 17 + Math.random() * 6
            : 13 + Math.random() * 5;
        npcBusHonkTimer = npcBusReckless ? 2.4 + Math.random() * 1.6 : 3.5 + Math.random() * 2.5;
        const route = npcBusReckless ? TOWN_CENTER_RECKLESS_WAYPOINTS : BUS_LOOP_WAYPOINTS;
        npcBusWaypointIdx = findNextWaypointIndex(bus.root.position, route);
        const busIntro = npcBusReturningToPark
          ? t().car.valetReturnLines[Math.floor(Math.random() * t().car.valetReturnLines.length)]
          : npcBusReckless
            ? t().car.recklessDriveLines[Math.floor(Math.random() * t().car.recklessDriveLines.length)]
            : t().bus.honkText;
        actor.dialogueCloud.showTemporaryLine(busIntro, 4.8);
        if (!npcBusReturningToPark) {
          boardNearbyBunniesOntoBus(3);
        }
      } else {
        busPassengerSeats[tr.seatIndex] = actor;
        const lines = t().bus.passengerLines;
        actor.dialogueCloud.showTemporaryLine(lines[Math.floor(Math.random() * lines.length)], 4.8);
      }
      updateBusHudText();
    }
  }

  function startDismount(
    actor: RabbitActor,
    vehicle: VehicleKind,
    seatRole: 'driver' | 'passenger',
    seatIndex: number,
    isPlayer: boolean,
    instant = false
  ): void {
    actor.doll.root.getWorldPosition(_tmpWorldPos);
    actor.doll.root.getWorldQuaternion(_tmpWorldQuat);
    _tmpEuler.setFromQuaternion(_tmpWorldQuat, 'YXZ');
    const startYaw = _tmpEuler.y;

    scene.add(actor.doll.root);
    actor.doll.root.position.copy(_tmpWorldPos);
    actor.doll.root.rotation.set(0, startYaw, 0);
    if (vehicle === 'lambo') {
      lambo.resetDriverSeat();
    }

    const { landPos, walkAwayPos, faceYaw } = getSafeDismountPositions(
      vehicle,
      seatRole,
      seatIndex,
      isPlayer
    );

    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.vehicleSafeTimer = isPlayer ? 2.4 : 3.2;

    if (instant) {
      actor.vehicleTransition = null;
      actor.doll.root.position.copy(landPos);
      actor.doll.root.rotation.set(0, faceYaw, 0);
      if (isPlayer) {
        actor.doll.setSelected(true);
      } else {
        actor.homePos.copy(landPos);
      }
      return;
    }

    actor.vehicleTransition = {
      phase: 'dismounting',
      vehicle,
      seatRole,
      seatIndex,
      progress: 0,
      duration: vehicle === 'bike' ? 0.38 : 0.44,
      startPos: _tmpWorldPos.clone(),
      startYaw,
      endPos: landPos,
      endYaw: faceYaw,
      walkAwayTarget: walkAwayPos,
      hopHeight: vehicle === 'bike' ? 0.52 : 0.72,
      isPlayer,
      timer: 1.5,
    };
  }

  function updateVehicleTransition(actor: RabbitActor, dt: number, elapsed: number): void {
    const tr = actor.vehicleTransition;
    if (!tr) return;
    const pos = actor.doll.root.position;

    if (tr.phase === 'walkingTo') {
      tr.timer -= dt;
      // Abort if seat got taken or timed out
      if (tr.timer <= 0 || isSeatReservedOrTaken(tr.vehicle, tr.seatRole, tr.seatIndex, actor)) {
        actor.vehicleTransition = null;
        return;
      }
      const sidePos = getBoardingSidePos(tr.vehicle, tr.seatRole, tr.seatIndex);
      const dx = sidePos.x - pos.x;
      const dz = sidePos.z - pos.z;
      const dist = Math.hypot(dx, dz);
      const vDist = Math.hypot(
        getVehicleRoot(tr.vehicle).position.x - pos.x,
        getVehicleRoot(tr.vehicle).position.z - pos.z
      );
      const isHeartieRunningToBus = actor === heartieActor && tr.vehicle === 'bus';
      const isRunningToBus = tr.vehicle === 'bus' && !tr.isPlayer;
      if (dist > (isHeartieRunningToBus ? 110 : 48)) {
        actor.vehicleTransition = null;
        return;
      }
      if (dist < 1.35 || vDist < (tr.vehicle === 'bus' ? 3.2 : 2.3)) {
        // Begin the hop-in boarding animation!
        tr.phase = 'boarding';
        tr.progress = 0;
        tr.startPos.copy(pos);
        tr.startYaw = actor.doll.root.rotation.y;
        return;
      }
      const speed = isHeartieRunningToBus ? 8.8 : isRunningToBus ? 8.2 : 3.2;
      const actualSpeed = stepRabbitTowardTarget(
        actor,
        sidePos.x,
        sidePos.z,
        speed,
        dt,
        isRunningToBus ? 13 : 9,
        village.colliders
      );
      pos.y = getTerrainHeight(pos.x, pos.z);
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: actualSpeed,
        maxSpeed: 3.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        expression: isRunningToBus ? 'happy' : undefined,
      });
    } else if (tr.phase === 'boarding') {
      // If another bunny took the seat mid-hop, abort gracefully
      if (!tr.isPlayer && isSeatReservedOrTaken(tr.vehicle, tr.seatRole, tr.seatIndex, actor)) {
        actor.vehicleTransition = null;
        return;
      }
      tr.progress += dt / tr.duration;
      const p = Math.min(1, tr.progress);
      const eased = p * p * (3 - 2 * p);
      getSeatWorldPositionForActor(tr.vehicle, tr.seatRole, tr.seatIndex, actor, tr.endPos);
      tr.endYaw = getVehicleRoot(tr.vehicle).rotation.y;

      pos.lerpVectors(tr.startPos, tr.endPos, eased);
      pos.y += Math.sin(p * Math.PI) * tr.hopHeight;

      const yawDiff = Math.atan2(
        Math.sin(tr.endYaw - tr.startYaw),
        Math.cos(tr.endYaw - tr.startYaw)
      );
      actor.doll.root.rotation.y = tr.startYaw + yawDiff * eased;

      const fakeVy = Math.cos(p * Math.PI) * 8.0;
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 1.5,
        maxSpeed: 4.0,
        verticalVelocity: fakeVy,
        isGrounded: false,
        justLanded: false,
      });

      if (tr.progress >= 1) {
        completeBoarding(actor);
      }
    } else if (tr.phase === 'dismounting') {
      tr.progress += dt / tr.duration;
      const p = Math.min(1, tr.progress);
      const eased = p * p * (3 - 2 * p);
      pos.lerpVectors(tr.startPos, tr.endPos, eased);
      pos.y += Math.sin(p * Math.PI) * tr.hopHeight;

      const yawDiff = Math.atan2(
        Math.sin(tr.endYaw - tr.startYaw),
        Math.cos(tr.endYaw - tr.startYaw)
      );
      actor.doll.root.rotation.y = tr.startYaw + yawDiff * eased;

      const fakeVy = Math.cos(p * Math.PI) * 7.5;
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 1.2,
        maxSpeed: 4.0,
        verticalVelocity: fakeVy,
        isGrounded: false,
        justLanded: p >= 1,
      });

      if (tr.progress >= 1) {
        pos.copy(tr.endPos);
        actor.doll.root.rotation.y = tr.endYaw;
        tr.phase = 'walkingAway';
        tr.timer = tr.isPlayer ? 0.55 : 1.65;
        if (tr.isPlayer) {
          actor.doll.setSelected(true);
        }
      }
    } else if (tr.phase === 'walkingAway') {
      tr.timer -= dt;
      // Immediately hand control back to the player if they press movement keys!
      if (tr.isPlayer && playerController.hasMovementInput()) {
        actor.vehicleTransition = null;
        return;
      }
      const dx = tr.walkAwayTarget.x - pos.x;
      const dz = tr.walkAwayTarget.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.35 || tr.timer <= 0) {
        if (!tr.isPlayer) {
          actor.homePos.copy(pos);
        }
        actor.vehicleTransition = null;
        return;
      }
      const speed = tr.isPlayer ? 3.2 : 2.9;
      const actualSpeed = stepRabbitTowardTarget(
        actor,
        tr.walkAwayTarget.x,
        tr.walkAwayTarget.z,
        speed,
        dt,
        9,
        village.colliders
      );
      pos.y = getTerrainHeight(pos.x, pos.z);

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: actualSpeed,
        maxSpeed: 3.8,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
      });
    }
  }

  function ejectNpcDriver(instant = false): void {
    if (!npcDriver) return;
    const driver = npcDriver;
    npcDriver = null;
    npcCarReturningToPark = false;
    npcCarStallTarget = false;
    driver.isNpcDriving = false;
    npcDriveTimer = 0;
    npcDriveCooldown = 9 + Math.random() * 6;
    startDismount(driver, 'car', 'driver', -1, false, instant);
  }

  function startNpcDriver(actor: RabbitActor): void {
    if (isSeatReservedOrTaken('car', 'driver', -1)) return;
    startBoarding(actor, 'car', 'driver', -1, false, false);
  }

  function exitCar(instant = false): void {
    const driver = rabbits[activeIndex];
    if (
      (driver.vehicleTransition?.vehicle === 'car' || driver.vehicleTransition?.vehicle === 'lambo') &&
      driver.vehicleTransition.phase === 'boarding'
    ) {
      if (driver.vehicleTransition.vehicle === 'lambo') {
        lambo.resetDriverSeat();
      }
      driver.vehicleTransition = null;
      driver.doll.setSelected(true);
      updateCarHudText();
      return;
    }
    if (!isDriving) return;
    const exitKind = drivenCarKind ?? 'car';
    isDriving = false;
    drivenCarKind = null;
    honkBannerTimer = 0;
    startDismount(driver, exitKind, 'driver', -1, true, instant);
    updateCarHudText();
  }

  function enterCar(): void {
    const driver = rabbits[activeIndex];
    if (isDriving || !nearCar || driver.vehicleTransition) return;
    const targetKind = nearCarKind ?? 'car';
    if (targetKind === 'car' && npcDriver) {
      ejectNpcDriver();
    }
    stopRoasting();
    stopFishing();
    startBoarding(driver, targetKind, 'driver', -1, true, true);
    updateCarHudText();
  }

  function toggleCar(): void {
    if (isDriving) {
      exitCar();
    } else if (nearCar) {
      enterCar();
    }
  }

  function updateCarHudText(): void {
    const tr = t();
    const isLambo = (isDriving ? drivenCarKind : nearCarKind) === 'lambo';
    carToggleBtn.textContent = isDriving
      ? isLambo
        ? tr.car.lamboExitPrompt
        : tr.car.exitPrompt
      : isLambo
        ? tr.car.lamboEnterPrompt
        : tr.car.enterPrompt;
    if (!isDriving) {
      carStatusEl.textContent = '';
    } else if (honkBannerTimer > 0) {
      carStatusEl.textContent = isLambo ? tr.car.lamboHonkText : tr.car.honkText;
    } else {
      carStatusEl.textContent = isLambo ? tr.car.lamboDrivingHint : tr.car.drivingHint;
    }
  }

  carToggleBtn.addEventListener('click', toggleCar);

  function ejectNpcBiker(instant = false): void {
    if (!npcBiker) return;
    const rider = npcBiker;
    npcBiker = null;
    npcBikeReturningToPark = false;
    rider.isNpcBiking = false;
    npcBikeTimer = 0;
    npcBikeCooldown = 9 + Math.random() * 6;
    startDismount(rider, 'bike', 'driver', -1, false, instant);
  }

  function startNpcBiker(actor: RabbitActor): void {
    if (isSeatReservedOrTaken('bike', 'driver', -1)) return;
    startBoarding(actor, 'bike', 'driver', -1, false, false);
  }

  function exitBike(instant = false): void {
    const rider = rabbits[activeIndex];
    if (rider.vehicleTransition?.vehicle === 'bike' && rider.vehicleTransition.phase === 'boarding') {
      rider.vehicleTransition = null;
      rider.doll.setSelected(true);
      updateBikeHudText();
      return;
    }
    if (!isBiking) return;
    isBiking = false;
    bellBannerTimer = 0;
    startDismount(rider, 'bike', 'driver', -1, true, instant);
    updateBikeHudText();
  }

  function enterBike(): void {
    const rider = rabbits[activeIndex];
    if (isBiking || !nearBike || rider.vehicleTransition) return;
    if (npcBiker) ejectNpcBiker();
    stopRoasting();
    stopFishing();
    startBoarding(rider, 'bike', 'driver', -1, true, true);
    updateBikeHudText();
  }

  function toggleBike(): void {
    if (isBiking) {
      exitBike();
    } else if (nearBike) {
      enterBike();
    }
  }

  function updateBikeHudText(): void {
    const tr = t();
    bikeToggleBtn.textContent = isBiking ? tr.bike.exitPrompt : tr.bike.enterPrompt;
    if (!isBiking) {
      bikeStatusEl.textContent = '';
    } else if (bellBannerTimer > 0) {
      bikeStatusEl.textContent = tr.bike.bellText;
    } else {
      bikeStatusEl.textContent = tr.bike.ridingHint;
    }
  }

  bikeToggleBtn.addEventListener('click', toggleBike);

  const boatPrompt = document.getElementById('boat-prompt')!;
  const boatButton = document.getElementById('boat-toggle-btn') as HTMLButtonElement;
  const boatStatus = document.getElementById('boat-status')!;
  let nearBoat = false;
  let boatCooldown = 5;
  let showingRowingControls = false;
  let showingUnderBridge = false;

  function updateBoatHudText() {
    const tr = t().boat;
    const blockedUnderBridge = boats.rowing && boats.underBridge;
    boatButton.disabled = blockedUnderBridge;
    boatButton.textContent = blockedUnderBridge
      ? tr.underBridgeBtn
      : boats.rowing
        ? tr.exitPrompt
        : tr.enterPrompt;
    showingRowingControls = boats.rowing;
    showingUnderBridge = blockedUnderBridge;
    ctrlSprintEl.textContent = boats.rowing ? t().mobile.boost : t().controls.sprint;
    for (const label of [ctrlHopEl, ctrlFlyEl, ctrlKungfuEl]) {
      label.hidden = boats.rowing;
      const key = label.previousElementSibling as HTMLElement;
      key.style.display = boats.rowing ? 'none' : '';
    }
    updateLockBackHud();
    boatStatus.textContent = blockedUnderBridge
      ? tr.underBridgeHint
      : boats.rowing
        ? isMobileDevice
          ? tr.touchHint
          : tr.ridingHint
        : '';
  }

  function toggleBoat() {
    if (!boats.rowing && !nearBoat) return;
    playerController.clearQueuedActions();
    if (boats.rowing) {
      if (boats.underBridge) {
        updateBoatHudText();
        rabbits[activeIndex].dialogueCloud.showTemporaryLine(t().boat.underBridgeHint, 2.2);
        return;
      }
      boats.leave(village.colliders);
    } else {
      const targetBoat = boats.findNearestBoardableBoat(rabbits[activeIndex].doll.root.position);
      if (targetBoat?.returner) {
        boatReturn.cancel(targetBoat.returner);
      }
      boats.board(rabbits[activeIndex]);
    }
    updateBoatHudText();
  }
  boatButton.addEventListener('click', toggleBoat);

  function disembarkNpcBusPassengers(instant = false): void {
    for (let i = 0; i < busPassengerSeats.length; i++) {
      const p = busPassengerSeats[i];
      if (!p) continue;
      if (playerBusRole === 'passenger' && p === rabbits[activeIndex]) continue;
      busPassengerSeats[i] = null;
      p.isOnBus = false;
      startDismount(p, 'bus', 'passenger', i, false, instant);
    }
    updateBusHudText();
  }

  function boardNearbyBunniesOntoBus(maxCount = 4): void {
    const candidates = rabbits
      .map((r, idx) => ({ r, idx, d: r.doll.root.position.distanceTo(bus.root.position) }))
      .filter(
        ({ r, idx }) =>
          idx !== activeIndex &&
          !r.staysAtHome &&
          r.indoorRoom === null &&
          !r.isWalkingToIndoorDoor &&
          !r.talkingToPlayer &&
          !r.giftingWithPlayer &&
          r.giftReactionTimer <= 0 &&
          !r.photoPoseActive &&
          !r.chapelDutyActive &&
          r !== npcBusDriver &&
          !r.isNpcDriving &&
          !r.isNpcBiking &&
          !r.isOnBus &&
          !r.vehicleTransition &&
          !r.inRingMatch &&
          !r.clothingStallServingPlayer &&
          r.bbqState === 'none'
      )
      .sort((a, b) => a.d - b.d);

    let scheduled = getBusPassengerCount();
    for (const { r, d } of candidates) {
      if (scheduled >= Math.min(busPassengerSeats.length, maxCount)) break;
      if (d > 14 && scheduled > 0) break;
      const seatIdx = findOpenBusPassengerSeat();
      if (seatIdx === -1) break;
      startBoarding(r, 'bus', 'passenger', seatIdx, false, false);
      scheduled++;
    }
    updateBusHudText();
  }

  function summonNpcBusDriver(): void {
    if (npcBusDriver || playerBusRole === 'driver') return;
    if (isSeatReservedOrTaken('bus', 'driver', -1)) return;
    let candidate: RabbitActor | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (r.staysAtHome || r.indoorRoom !== null || r.isWalkingToIndoorDoor || r.photoPoseActive || r.chapelDutyActive || r.talkingToPlayer || r.giftingWithPlayer || r.giftReactionTimer > 0) continue;
      if (
        r.interactionMode !== 'none' ||
        r.inRingMatch ||
        r.bbqState !== 'none' ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.clothingStallServingPlayer ||
        r.vehicleTransition
      )
        continue;
      const d = r.doll.root.position.distanceTo(bus.root.position);
      if (d < bestDist) {
        bestDist = d;
        candidate = r;
      }
    }
    if (candidate) {
      startBoarding(candidate, 'bus', 'driver', -1, false, false);
    }
  }

  function ejectNpcBusTour(instant = false): void {
    disembarkNpcBusPassengers(instant);
    if (!npcBusDriver) return;
    const drv = npcBusDriver;
    npcBusDriver = null;
    npcBusReturningToPark = false;
    npcBusStallTarget = false;
    drv.isOnBus = false;
    npcBusTimer = 0;
    npcBusCooldown = 12 + Math.random() * 8;
    startDismount(drv, 'bus', 'driver', -1, false, instant);
  }

  function startNpcBusTour(driver: RabbitActor): void {
    if (isSeatReservedOrTaken('bus', 'driver', -1)) return;
    startBoarding(driver, 'bus', 'driver', -1, false, false);
  }

  function exitBus(instant = false): void {
    const actor = rabbits[activeIndex];
    if (actor.vehicleTransition?.vehicle === 'bus' && actor.vehicleTransition.phase === 'boarding') {
      actor.vehicleTransition = null;
      actor.doll.setSelected(true);
      updateBusHudText();
      return;
    }
    if (playerBusRole === 'none') return;
    const prevRole = playerBusRole;
    const prevSeat = playerBusSeatIndex;
    playerBusRole = 'none';
    playerBusSeatIndex = -1;
    busHonkTimer = 0;

    if (prevRole === 'driver') {
      disembarkNpcBusPassengers(instant);
    } else if (prevSeat >= 0 && busPassengerSeats[prevSeat] === actor) {
      busPassengerSeats[prevSeat] = null;
    }

    actor.isOnBus = false;
    startDismount(actor, 'bus', prevRole, prevSeat, true, instant);
    updateBusHudText();
  }

  function enterBusAsDriver(): void {
    const actor = rabbits[activeIndex];
    if (playerBusRole === 'driver' || actor.vehicleTransition) return;
    if (playerBusRole === 'none' && !nearBus) return;

    if (playerBusRole === 'passenger') {
      // Switch from passenger seat to driver seat!
      if (playerBusSeatIndex >= 0 && busPassengerSeats[playerBusSeatIndex] === actor) {
        busPassengerSeats[playerBusSeatIndex] = null;
      }
      if (npcBusDriver) {
        const prevDrv = npcBusDriver;
        npcBusDriver = null;
        prevDrv.isOnBus = false;
        startDismount(prevDrv, 'bus', 'driver', -1, false, false);
      }
      // Detach at current world pos and hop neatly into the driver seat
      actor.doll.root.getWorldPosition(_tmpWorldPos);
      scene.add(actor.doll.root);
      actor.doll.root.position.copy(_tmpWorldPos);
      playerBusRole = 'none';
      playerBusSeatIndex = -1;
      actor.isOnBus = false;
      startBoarding(actor, 'bus', 'driver', -1, true, true);
      updateBusHudText();
      return;
    }

    if (npcBusDriver) {
      const prevDrv = npcBusDriver;
      npcBusDriver = null;
      prevDrv.isOnBus = false;
      startDismount(prevDrv, 'bus', 'driver', -1, false, false);
    }
    stopRoasting();
    stopFishing();
    startBoarding(actor, 'bus', 'driver', -1, true, true);
    updateBusHudText();
  }

  function enterBusAsPassenger(): void {
    const actor = rabbits[activeIndex];
    if (playerBusRole === 'passenger' || actor.vehicleTransition) return;
    if (playerBusRole === 'none' && !nearBus) return;

    let openSeat = findOpenBusPassengerSeat(actor);
    if (openSeat === -1) {
      // Make room by gently asking the last NPC passenger to hop off
      for (let i = busPassengerSeats.length - 1; i >= 0; i--) {
        const p = busPassengerSeats[i];
        if (p && p !== actor) {
          busPassengerSeats[i] = null;
          p.isOnBus = false;
          startDismount(p, 'bus', 'passenger', i, false, false);
          openSeat = i;
          break;
        }
      }
    }
    if (openSeat === -1) return;

    if (playerBusRole === 'driver') {
      // Switch from driver seat to passenger seat!
      actor.doll.root.getWorldPosition(_tmpWorldPos);
      scene.add(actor.doll.root);
      actor.doll.root.position.copy(_tmpWorldPos);
      playerBusRole = 'none';
      playerBusSeatIndex = -1;
      actor.isOnBus = false;
      startBoarding(actor, 'bus', 'passenger', openSeat, true, true);
      updateBusHudText();
      return;
    }

    stopRoasting();
    stopFishing();
    startBoarding(actor, 'bus', 'passenger', openSeat, true, true);
    updateBusHudText();
  }

  function toggleBus(): void {
    if (playerBusRole !== 'none') {
      exitBus();
    } else if (nearBus) {
      enterBusAsDriver();
    }
  }

  function handleBusPassengerBtn(): void {
    if (playerBusRole === 'none') {
      if (nearBus) enterBusAsPassenger();
    } else if (playerBusRole === 'driver') {
      enterBusAsPassenger();
    } else {
      enterBusAsDriver();
    }
  }

  function updateBusHudText(): void {
    const tr = t();
    const passengerCount = getBusPassengerCount();
    const onBus = playerBusRole !== 'none';
    busToggleBtn.textContent = onBus ? tr.bus.exitPrompt : tr.bus.enterPrompt;
    busPassengerBtn.textContent =
      playerBusRole === 'none'
        ? tr.bus.passengerPrompt
        : playerBusRole === 'driver'
          ? tr.bus.switchToPassenger
          : tr.bus.switchToDriver;
    busBoardBtn.textContent = `${tr.bus.boardBtn} (${passengerCount}/4)`;
    busBoardBtn.classList.toggle('hidden', !onBus);
    if (!onBus) {
      busStatusEl.textContent = '';
    } else if (busHonkTimer > 0) {
      busStatusEl.textContent = tr.bus.honkText;
    } else if (playerBusRole === 'passenger') {
      busStatusEl.textContent = tr.bus.passengerHint;
    } else {
      busStatusEl.textContent = tr.bus.drivingHint;
    }
  }

  busToggleBtn.addEventListener('click', toggleBus);
  busPassengerBtn.addEventListener('click', handleBusPassengerBtn);
  busBoardBtn.addEventListener('click', () => boardNearbyBunniesOntoBus(4));

  // --- London Eye Ferris Wheel ("兔兔之眼 摩天輪") Riding & Sequential All-Rabbits Boarding ---
  interface FerrisRiderState {
    phase: 'queued' | 'boarding' | 'riding';
    capsuleIndex: number;
    seatIndex: 0 | 1;
    hopProgress: number;
    hopStartPos: THREE.Vector3;
    lineCooldown: number;
    invitedByPlayer: boolean;
    rideTimer: number;
    pairId?: number | null;
    minPodSpacing?: number;
  }

  const ferrisRiders = new Map<RabbitActor, FerrisRiderState>();
  const ferrisQueue: RabbitActor[] = [];
  let nextFerrisPairId = 1;
  const ferrisTmpPos = new THREE.Vector3();
  const ferrisCapPos = new THREE.Vector3();
  let nearFerrisWheel = false;
  let ferrisHudRefreshTimer = 0;
  let ferrisAutoSpawnTimer = 7.5;

  // --- 大B (heartie) Romantic Ferris Wheel Proposal to 蠢蠢 (willow) ---
  type FerrisProposalPhase =
    | 'idle'
    | 'intro'
    | 'calling'
    | 'boarding'
    | 'rising'
    | 'proposing'
    | 'accepted'
    | 'forgot';

  interface FerrisProposalState {
    phase: FerrisProposalPhase;
    bigB: RabbitActor | null;
    chunchun: RabbitActor | null;
    capsuleIndex: number;
    timer: number;
    subStage: number;
    introLineIndex: number;
    introRevealedChars: number;
    introCharAccum: number;
    introFullText: string;
  }

  const ferrisProposal: FerrisProposalState = {
    phase: 'idle',
    bigB: null,
    chunchun: null,
    capsuleIndex: -1,
    timer: 0,
    subStage: 0,
    introLineIndex: 0,
    introRevealedChars: 0,
    introCharAccum: 0,
    introFullText: '',
  };

  const proposalCinemaCamPos = new THREE.Vector3();
  const proposalCinemaLookAt = new THREE.Vector3();

  function isPlayerInProposalGroundWait(): boolean {
    return (
      ferrisProposal.bigB === rabbits[activeIndex] &&
      (ferrisProposal.phase === 'intro' || ferrisProposal.phase === 'calling')
    );
  }

  function isProposalCinematicActive(): boolean {
    return ferrisProposal.phase === 'intro';
  }

  function renderProposalIntroLine(instantReveal = false): void {
    const tr = t();
    const lines = tr.ferris.proposeIntroLines;
    const idx = Math.min(ferrisProposal.introLineIndex, Math.max(0, lines.length - 1));
    const line = lines[idx];
    if (!line) return;

    cinemaStageTagEl.textContent = tr.ferris.proposeStageTag;
    cinemaStageTitleEl.textContent = tr.ferris.proposeStageTitle;
    cinemaDialogueHintEl.textContent = tr.ferris.proposeIntroHint;
    cinemaSkipBtn.textContent = tr.ferris.proposeIntroSkip;

    const isBigBSpeaking = line.speaker === 'bigB';
    cinemaDialogueCardEl.classList.toggle('bigb-speaking', isBigBSpeaking);
    cinemaSpeakerIconEl.textContent = isBigBSpeaking ? '💍' : '✨';
    cinemaSpeakerNameEl.textContent = isBigBSpeaking
      ? (tr.rabbitNames['heartie'] ?? '大B')
      : tr.ferris.proposeIntroNarrator;

    ferrisProposal.introFullText = line.text;
    if (!instantReveal) {
      dialogueLog.addEntry({
        rabbitId: isBigBSpeaking ? 'heartie' : 'cinemaNarrator',
        fallbackName: isBigBSpeaking ? (tr.rabbitNames['heartie'] ?? '大B') : tr.ferris.proposeIntroNarrator,
        furColor: isBigBSpeaking ? '#f5efe6' : '#3a2c44',
        shirtColor: isBigBSpeaking ? '#e88a9a' : '#ffd996',
        text: line.text,
        kind: 'dialogue',
      });
      if (isBigBSpeaking) {
        voiceTtsSystem.playLine('heartie', getLocale(), line.text);
      } else {
        voiceTtsSystem.playLine('narrator', getLocale(), line.text);
      }
    }
    if (instantReveal) {
      ferrisProposal.introRevealedChars = line.text.length;
      ferrisProposal.introCharAccum = line.text.length;
      cinemaDialogueTextEl.textContent = line.text;
    } else {
      ferrisProposal.introRevealedChars = 0;
      ferrisProposal.introCharAccum = 0;
      cinemaDialogueTextEl.textContent = '';
    }
  }

  let cinemaBannerShrinkTimer: number | null = null;

  function startCinemaBannerTimer(): void {
    if (cinemaBannerShrinkTimer !== null) {
      window.clearTimeout(cinemaBannerShrinkTimer);
      cinemaBannerShrinkTimer = null;
    }
    proposalCinematicEl.classList.remove('banner-compact');
    cinemaBannerShrinkTimer = window.setTimeout(() => {
      cinemaBannerShrinkTimer = null;
      if (proposalCinematicEl.classList.contains('active')) {
        proposalCinematicEl.classList.add('banner-compact');
      }
    }, 5000);
  }

  function clearCinemaBannerTimer(): void {
    if (cinemaBannerShrinkTimer !== null) {
      window.clearTimeout(cinemaBannerShrinkTimer);
      cinemaBannerShrinkTimer = null;
    }
    proposalCinematicEl.classList.remove('banner-compact');
  }

  function closeProposalCinematicOverlay(): void {
    clearCinemaBannerTimer();
    ferrisProposal.bigB?.dialogueCloud.setSideMode('top');
    ferrisProposal.chunchun?.dialogueCloud.setSideMode('top');
    proposalCinematicEl.classList.remove('active');
    proposalCinematicEl.setAttribute('aria-hidden', 'true');
    appEl.classList.remove('cinematic-mode');
  }

  function finishProposalIntro(): void {
    if (ferrisProposal.phase !== 'intro') return;
    closeProposalCinematicOverlay();

    const bigB = ferrisProposal.bigB;
    const chunchun = ferrisProposal.chunchun;
    if (!bigB || !chunchun) {
      cancelFerrisProposal(false);
      return;
    }

    const tr = t().ferris;
    ferrisProposal.phase = 'calling';
    ferrisProposal.timer = 0;
    bigB.dialogueCloud.showTemporaryLine(tr.proposeCallBigBLine, 3.8);
    chunchun.dialogueCloud.showTemporaryLine(tr.proposeChunChunComeLine, 3.6);
    updateFerrisHudText();
  }

  function advanceProposalIntro(): void {
    if (ferrisProposal.phase !== 'intro') return;
    if (ferrisProposal.introRevealedChars < ferrisProposal.introFullText.length) {
      ferrisProposal.introRevealedChars = ferrisProposal.introFullText.length;
      cinemaDialogueTextEl.textContent = ferrisProposal.introFullText;
      return;
    }
    const lines = t().ferris.proposeIntroLines;
    if (ferrisProposal.introLineIndex + 1 < lines.length) {
      ferrisProposal.introLineIndex++;
      renderProposalIntroLine(false);
    } else {
      finishProposalIntro();
    }
  }

  cinemaDialogueCardEl.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('.cinema-skip-btn')) return;
    if (dojoRaidEvent.isActive()) {
      advanceDojoRaid();
      return;
    }
    advanceProposalIntro();
  });
  cinemaSkipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (dojoRaidEvent.isActive()) {
      closeDojoRaid();
      return;
    }
    finishProposalIntro();
  });

  // --- Boxing Ring "有人踢館" (Stinky-Foot Sect Dojo Raid) Movie Event ---
  let nearBoxingRingRaid = false;
  let lastDojoRaidCam: DojoRaidCameraDirective | null = null;
  let lastLoggedDojoBeat = -1;

  function updateDojoRaidHudText(): void {
    const tr = t().dojoRaid;
    dojoRaidBtn.textContent = tr.triggerBtn;
    dojoRaidStatusEl.textContent = tr.statusHint;
  }

  function syncDojoRaidOverlay(): void {
    if (!dojoRaidEvent.isActive()) return;
    const tr = t().dojoRaid;
    const state = dojoRaidEvent.getDialogueState();

    cinemaStageTagEl.textContent = tr.stageTag;
    cinemaStageTitleEl.textContent = tr.stageTitle;
    cinemaDialogueHintEl.textContent = tr.continueHint;
    cinemaSkipBtn.textContent = tr.skipBtn;

    const iconMap: Record<typeof state.speaker, string> = {
      narrator: '🎬',
      blackDog: '🐕‍🦺',
      whiteDog: '🪧',
      barnaby: '🐰',
      thickFoot: '🥋',
      sleepyTraitor: '😴',
      thickFootTwin: '🌸',
    };
    cinemaDialogueCardEl.classList.toggle('bigb-speaking', state.speaker === 'thickFoot');
    cinemaSpeakerIconEl.textContent = iconMap[state.speaker];
    cinemaSpeakerNameEl.textContent = tr.speakerNames[state.speaker];
    cinemaDialogueTextEl.textContent = state.text;

    if (state.beatIndex !== lastLoggedDojoBeat && state.fullText.length > 0) {
      lastLoggedDojoBeat = state.beatIndex;
      const swatchMap: Record<typeof state.speaker, { id: string; fur: string; shirt: string }> = {
        narrator: { id: 'cinemaNarrator', fur: '#3a2c44', shirt: '#ffcf6e' },
        blackDog: { id: 'stinkyBlackDog', fur: '#1f2128', shirt: '#387ab8' },
        whiteDog: { id: 'stinkyWhiteDog', fur: '#f3f0e8', shirt: '#a81c2b' },
        barnaby: { id: 'barnaby', fur: '#b68964', shirt: '#313742' },
        thickFoot: { id: 'ribbonWhite', fur: '#f6f1e7', shirt: '#d94d4d' },
        sleepyTraitor: { id: 'bluebell', fur: '#9bb5d6', shirt: '#6c87b0' },
        thickFootTwin: { id: 'ribbonTan', fur: '#c79b70', shirt: '#d98c4d' },
      };
      const sw = swatchMap[state.speaker];
      dialogueLog.addEntry({
        rabbitId: sw.id,
        fallbackName: tr.speakerNames[state.speaker],
        furColor: sw.fur,
        shirtColor: sw.shirt,
        text: state.fullText,
        kind: 'dialogue',
      });
    }
  }

  function startDojoRaid(): void {
    if (dojoRaidEvent.isActive() || isProposalCinematicActive() || isIndoors) return;
    if (dialogueBox.isOpen()) dialogueBox.close();
    closeGiftPicker();
    if (isWeddingPhotoActive) exitWeddingPhoto();
    if (ferrisProposal.phase !== 'idle') cancelFerrisProposal(false);
    aibaBandShowEvent.stop();
    catwalkEvent.cancelAll();
    founderPatrolEvent.cancelAll();
    lastLoggedDojoBeat = -1;

    dojoRaidEvent.start(() => {
      village.releaseSnowPianoRabbit();
      for (const r of rabbits) {
        boatReturn.cancel(r);
        lampRepair.cancel(r);
        bbqReplace.cancel(r);
        indoorOccupancy.exitIndoorToOutdoor(r, false, village.colliders);
      }
    });

    proposalCinematicEl.classList.add('dojo-raid-theme', 'active');
    proposalCinematicEl.setAttribute('aria-hidden', 'false');
    appEl.classList.add('cinematic-mode');
    startCinemaBannerTimer();
    syncDojoRaidOverlay();
  }

  function closeDojoRaid(): void {
    if (!dojoRaidEvent.isActive()) return;
    dojoRaidEvent.stop();
    lastDojoRaidCam = null;
    clearCinemaBannerTimer();
    proposalCinematicEl.classList.remove('active', 'dojo-raid-theme');
    proposalCinematicEl.setAttribute('aria-hidden', 'true');
    appEl.classList.remove('cinematic-mode');
  }

  function advanceDojoRaid(): void {
    if (!dojoRaidEvent.isActive()) return;
    const stillActive = dojoRaidEvent.advance();
    if (!stillActive) {
      lastDojoRaidCam = null;
      clearCinemaBannerTimer();
      proposalCinematicEl.classList.remove('active', 'dojo-raid-theme');
      proposalCinematicEl.setAttribute('aria-hidden', 'true');
      appEl.classList.remove('cinematic-mode');
      return;
    }
    syncDojoRaidOverlay();
  }

  dojoRaidBtn.addEventListener('click', startDojoRaid);

  // --- Boxing Ring Side Stage "相葉雅兔 Band Show" Interactive Button ---
  let nearBandShowStage = false;

  function updateBandShowHudText(): void {
    const tr = t().bandShow;
    const live = aibaBandShowEvent.isActive();
    bandShowBtn.textContent = live ? tr.stopBtn : tr.startBtn;
    bandShowBtn.classList.toggle('live', live);
    bandShowStatusEl.textContent = live ? tr.liveHint : tr.idleHint;
  }

  function toggleBandShow(): void {
    if (dojoRaidEvent.isActive() || isProposalCinematicActive() || isIndoors) return;
    sfxSystem.playUiClick();
    if (aibaBandShowEvent.isActive()) {
      aibaBandShowEvent.stop();
      return;
    }
    aibaBandShowEvent.start(rabbits[activeIndex], (actor) => {
      village.releaseSnowPianoRabbit();
      boatReturn.cancel(actor);
      lampRepair.cancel(actor);
      bbqReplace.cancel(actor);
      indoorOccupancy.exitIndoorToOutdoor(actor, false, village.colliders);
    });
  }

  bandShowBtn.addEventListener('click', toggleBandShow);

  function isCapsuleAtTop(capsuleIndex: number, toleranceRad = 0.34): boolean {
    const ang = village.londonEye.getCapsuleWorldAngle(capsuleIndex);
    let diff = ang - Math.PI / 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) <= toleranceRad;
  }

  function cancelFerrisProposal(keepChunchunOnWheel = false): void {
    if (ferrisProposal.phase === 'idle') return;
    closeProposalCinematicOverlay();
    if (ferrisProposal.bigB) {
      ferrisProposal.bigB.doll.setProposalRingVisible(false);
    }
    const wasGroundPhase = ferrisProposal.phase === 'intro' || ferrisProposal.phase === 'calling';
    if (
      ferrisProposal.chunchun &&
      (!keepChunchunOnWheel || wasGroundPhase)
    ) {
      if (wasGroundPhase) {
        ferrisProposal.chunchun.isOnFerrisWheel = false;
        ferrisProposal.chunchun.velocity.set(0, 0, 0);
        ferrisProposal.chunchun.pauseTimer = 0.6;
      } else if (!keepChunchunOnWheel) {
        detachNpcFromFerrisWheel(ferrisProposal.chunchun, false);
      }
    }
    ferrisProposal.phase = 'idle';
    ferrisProposal.bigB = null;
    ferrisProposal.chunchun = null;
    ferrisProposal.capsuleIndex = -1;
    ferrisProposal.timer = 0;
    ferrisProposal.subStage = 0;
    ferrisProposal.introLineIndex = 0;
    ferrisProposal.introRevealedChars = 0;
    ferrisProposal.introCharAccum = 0;
    ferrisProposal.introFullText = '';
    updateFerrisHudText();
  }

  function startFerrisProposal(): void {
    if (ferrisProposal.phase !== 'idle') return;
    const activeActor = rabbits[activeIndex];
    if (!activeActor || activeActor.doll.config.id !== 'heartie') return;
    if (
      isPlayerOnFerrisWheel() ||
      !nearFerrisWheel ||
      isIndoors ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isWeddingPhotoActive ||
      dialogueBox.isOpen()
    ) {
      return;
    }

    const chunchun = rabbits.find((r) => r.doll.config.id === 'willow');
    if (!chunchun) return;

    if (isRoasting) stopRoasting();
    if (isFishing) stopFishing();
    stopMulledWine();
    playerSlidePhase = 'none';

    // Resume gentle rotation if the wheel was paused so they actually reach the top & bottom!
    if (village.londonEye.getSpeedMode() === 'paused') {
      village.londonEye.setSpeedMode('normal');
    }

    // Detach 蠢蠢 from whatever she was doing (place on exit deck if she was riding the wheel!)
    const existingChunchunState = ferrisRiders.get(chunchun);
    const chunchunWasAboard =
      existingChunchunState !== undefined &&
      (existingChunchunState.phase === 'riding' || existingChunchunState.phase === 'boarding');
    detachNpcFromFerrisWheel(chunchun, chunchunWasAboard);
    detachNpcForPhoto(chunchun);
    cancelNpcBbq(chunchun);
    cancelNpcPark(chunchun);
    cancelNpcPond(chunchun);
    cancelNpcPlazaBench(chunchun, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
    cancelNpcMulledWine(chunchun);
    cancelNpcClothingStall(chunchun);
    if (chunchun.interactionMode !== 'none' || chunchun.inRingMatch) {
      clearInteraction(chunchun, false);
    }
    chunchun.inRingMatch = false;
    chunchun.ringState = 'none';
    chunchun.chapelDutyActive = false;
    chunchun.knockedDownTimer = 0;
    chunchun.kungfuPose = 'none';
    chunchun.kungfuTimer = 0;
    chunchun.laiseeTimer = 0;
    chunchun.laiseeTargetPos = null;
    chunchun.flyTimer = 0;
    chunchun.pauseTimer = 0;
    chunchun.velocity.set(0, 0, 0);
    chunchun.verticalVelocity = 0;
    chunchun.isGrounded = true;
    chunchun.isOnFerrisWheel = true;

    activeActor.velocity.set(0, 0, 0);
    activeActor.verticalVelocity = 0;
    activeActor.isGrounded = true;

    ferrisProposal.bigB = activeActor;
    ferrisProposal.chunchun = chunchun;
    ferrisProposal.capsuleIndex = -1;
    ferrisProposal.timer = 0;
    ferrisProposal.subStage = 0;
    ferrisProposal.phase = 'intro';
    ferrisProposal.introLineIndex = 0;

    renderProposalIntroLine(false);
    ferrisProposal.bigB?.dialogueCloud.setSideMode('right');
    ferrisProposal.chunchun?.dialogueCloud.setSideMode('left');
    proposalCinematicEl.classList.add('active');
    proposalCinematicEl.setAttribute('aria-hidden', 'false');
    startCinemaBannerTimer();
    appEl.classList.add('cinematic-mode');
    updateFerrisHudText();
  }

  function pickFerrisLine(lines: string[]): string {
    return lines[Math.floor(Math.random() * lines.length)];
  }

  function isPlayerOnFerrisWheel(): boolean {
    const st = ferrisRiders.get(rabbits[activeIndex]);
    return st !== undefined && (st.phase === 'riding' || st.phase === 'boarding');
  }

  function countCapsuleRiders(capsuleIndex: number): number {
    let count = 0;
    for (const st of ferrisRiders.values()) {
      if ((st.phase === 'riding' || st.phase === 'boarding') && st.capsuleIndex === capsuleIndex) {
        count++;
      }
    }
    return count;
  }

  function findFreeSeatInCapsule(capsuleIndex: number): 0 | 1 | -1 {
    let seat0Taken = false;
    let seat1Taken = false;
    for (const st of ferrisRiders.values()) {
      if ((st.phase === 'riding' || st.phase === 'boarding') && st.capsuleIndex === capsuleIndex) {
        if (st.seatIndex === 0) seat0Taken = true;
        if (st.seatIndex === 1) seat1Taken = true;
      }
    }
    if (!seat0Taken) return 0;
    if (!seat1Taken) return 1;
    return -1;
  }

  function detachNpcFromFerrisWheel(actor: RabbitActor, placeOnExitDeck = false): void {
    const qIdx = ferrisQueue.indexOf(actor);
    if (qIdx >= 0) ferrisQueue.splice(qIdx, 1);
    const hadState = ferrisRiders.delete(actor);
    if (hadState || actor.isOnFerrisWheel) {
      actor.isOnFerrisWheel = false;
      if (placeOnExitDeck) {
        const angle = (Math.random() - 0.5) * 1.4;
        const radius = 0.8 + Math.random() * 1.8;
        const ex = village.londonEye.exitSpot.x + Math.cos(angle) * radius;
        const ez = village.londonEye.exitSpot.z + Math.sin(angle) * radius;
        actor.doll.root.position.set(ex, village.londonEye.exitSpot.y, ez);
        actor.doll.root.rotation.set(0, Math.PI, 0);
        actor.velocity.set(0, 0, 0);
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
      }
    }
  }

  function updateFerrisHudText(): void {
    const tr = t().ferris;
    const activeActor = rabbits[activeIndex];
    const playerState = ferrisRiders.get(activeActor);
    const playerRiding =
      playerState !== undefined &&
      (playerState.phase === 'riding' || playerState.phase === 'boarding');

    ferrisToggleBtn.textContent = playerRiding ? tr.exitPrompt : tr.enterPrompt;

    const isBigB = activeActor.doll.config.id === 'heartie';
    const canStartProposal = isBigB && !playerRiding && nearFerrisWheel && ferrisProposal.phase === 'idle';
    const proposalActiveOnHud =
      isBigB && ferrisProposal.phase !== 'idle' && ferrisProposal.phase !== 'intro';
    const showProposeBtn = canStartProposal || proposalActiveOnHud;
    ferrisToggleBtn.disabled = isBigB && ferrisProposal.phase === 'calling';
    ferrisProposeBtn.classList.toggle('hidden', !showProposeBtn);
    if (showProposeBtn) {
      if (ferrisProposal.phase === 'idle') {
        ferrisProposeBtn.textContent = tr.proposeBtn;
        ferrisProposeBtn.disabled = false;
      } else if (ferrisProposal.phase === 'calling' || ferrisProposal.phase === 'boarding') {
        ferrisProposeBtn.textContent = tr.proposeWaitingBtn;
        ferrisProposeBtn.disabled = true;
      } else if (ferrisProposal.phase === 'rising') {
        ferrisProposeBtn.textContent = tr.proposeRisingBtn;
        ferrisProposeBtn.disabled = true;
      } else {
        ferrisProposeBtn.textContent = tr.proposeSuccessBtn;
        ferrisProposeBtn.disabled = true;
      }
    }

    const speedMode = village.londonEye.getSpeedMode();
    ferrisSpeedBtn.textContent =
      speedMode === 'turbo'
        ? tr.speedTurboBtn
        : speedMode === 'fast'
          ? tr.speedFastBtn
          : speedMode === 'paused'
            ? tr.speedPausedBtn
            : tr.speedNormalBtn;

    let aboardNpcCount = 0;
    let queuedCount = 0;
    for (const [actor, st] of ferrisRiders.entries()) {
      if (actor === activeActor) continue;
      if (st.phase === 'queued') queuedCount++;
      else aboardNpcCount++;
    }
    const totalOtherRabbits = Math.max(0, rabbits.length - 1);
    const allOthersAboard = aboardNpcCount >= totalOtherRabbits && queuedCount === 0;
    const allOthersCalled = aboardNpcCount + queuedCount >= totalOtherRabbits;

    ferrisBoardOneBtn.textContent = tr.boardOneBtn;
    ferrisBoardOneBtn.disabled = allOthersCalled || totalOtherRabbits === 0;

    ferrisBoardPairBtn.textContent = tr.boardPairBtn;
    ferrisBoardPairBtn.disabled = allOthersCalled || totalOtherRabbits === 0;

    if (allOthersAboard && totalOtherRabbits > 0) {
      ferrisBoardAllBtn.textContent = `${tr.allAboardBtn} (${aboardNpcCount}/${totalOtherRabbits})`;
      ferrisBoardAllBtn.disabled = true;
    } else if (queuedCount > 0) {
      ferrisBoardAllBtn.textContent = `${tr.boardingBtn} (${aboardNpcCount}/${totalOtherRabbits})`;
      ferrisBoardAllBtn.disabled = true;
    } else {
      ferrisBoardAllBtn.textContent =
        aboardNpcCount > 0
          ? `${tr.boardAllBtn} (${aboardNpcCount}/${totalOtherRabbits})`
          : tr.boardAllBtn;
      ferrisBoardAllBtn.disabled = false;
    }

    const hasAnyNpcOnWheel = aboardNpcCount > 0 || queuedCount > 0;
    ferrisUnloadBtn.textContent = tr.unloadAllBtn;
    ferrisUnloadBtn.classList.toggle('hidden', !hasAnyNpcOnWheel);

    if (playerRiding && playerState && playerState.capsuleIndex >= 0) {
      const h = Math.round(village.londonEye.getCapsuleHeight(playerState.capsuleIndex));
      if (activeActor.dizzy > 0.08) {
        const pct = Math.min(99, Math.round(activeActor.dizzy * 100));
        ferrisStatusEl.textContent = `${tr.heightLabel} ${h}m · ${tr.dizzyLabel} 😵‍💫 ${pct}%`;
      } else if (isBigB && (ferrisProposal.phase === 'calling' || ferrisProposal.phase === 'boarding')) {
        ferrisStatusEl.textContent = `${tr.heightLabel} ${h}m · ${tr.proposeStatusWaiting}`;
      } else if (isBigB && ferrisProposal.phase === 'rising') {
        ferrisStatusEl.textContent = `${tr.heightLabel} ${h}m · ${tr.proposeStatusRising}`;
      } else if (isBigB && (ferrisProposal.phase === 'proposing' || ferrisProposal.phase === 'accepted')) {
        ferrisStatusEl.textContent = `${tr.heightLabel} ${h}m · ${tr.proposeStatusAccepted}`;
      } else {
        ferrisStatusEl.textContent =
          queuedCount > 0
            ? `${tr.heightLabel} ${h}m · ${tr.queueStatus} ${queuedCount}`
            : `${tr.heightLabel} ${h}m ✨`;
      }
    } else if (isBigB && ferrisProposal.phase === 'calling') {
      ferrisStatusEl.textContent = tr.proposeStatusWaiting;
    } else if (queuedCount > 0) {
      ferrisStatusEl.textContent = `${tr.queueStatus} ${queuedCount} 🎡`;
    } else {
      ferrisStatusEl.textContent = '';
    }
  }

  function enterFerrisWheelAsPlayer(): void {
    if (
      isPlayerOnFerrisWheel() ||
      isPlayerOnHotAirBalloon() ||
      isPlayerInProposalGroundWait() ||
      playerSpinnerSeatIndex >= 0 ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerPlazaBenchSeatIndex >= 0 ||
      playerSpinnerKnockedTimer > 0 ||
      isIndoors ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isWeddingPhotoActive ||
      dialogueBox.isOpen()
    ) {
      return;
    }
    if (isRoasting) stopRoasting();
    if (isFishing) stopFishing();
    stopMulledWine();
    playerSlidePhase = 'none';

    const actor = rabbits[activeIndex];
    const qIdx = ferrisQueue.indexOf(actor);
    if (qIdx >= 0) ferrisQueue.splice(qIdx, 1);

    village.londonEye.updateMatrixWorld();
    // Prefer an empty capsule near the bottom; if all 18 have 1 bunny, share the closest bottom capsule!
    let capIdx = village.londonEye.findClosestBottomCapsule((idx) => countCapsuleRiders(idx) === 0);
    if (capIdx < 0) {
      capIdx = village.londonEye.findClosestBottomCapsule((idx) => findFreeSeatInCapsule(idx) >= 0);
    }
    if (capIdx < 0) return;
    const seatIdx = findFreeSeatInCapsule(capIdx);
    if (seatIdx === -1) return;

    actor.isOnFerrisWheel = true;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    ferrisRiders.set(actor, {
      phase: 'boarding',
      capsuleIndex: capIdx,
      seatIndex: seatIdx,
      hopProgress: 0,
      hopStartPos: actor.doll.root.position.clone(),
      lineCooldown: 6 + Math.random() * 5,
      invitedByPlayer: true,
      rideTimer: 999,
    });
    actor.dialogueCloud.showTemporaryLine(pickFerrisLine(t().ferris.boardLines), 3.2);
    updateFerrisHudText();
  }

  const FERRIS_BOTTOM_EXIT_TOLERANCE_RAD = 0.35;

  function launchRabbitFromFerrisSeat(
    actor: RabbitActor,
    st: FerrisRiderState,
    isPlayer: boolean
  ): void {
    village.londonEye.updateMatrixWorld();
    if (st.phase !== 'riding') {
      const cap = village.londonEye.capsules[st.capsuleIndex];
      if (cap) {
        const seatAnchor = cap.seats[st.seatIndex];
        seatAnchor.getWorldPosition(ferrisTmpPos);
        const rabbitScale = actor.doll.config.scale ?? 1;
        ferrisTmpPos.y -= 0.56 * rabbitScale;
        actor.doll.root.position.copy(ferrisTmpPos);
      }
    }

    // Leap forward (North, -Z) out of the open panoramic front of the pod!
    actor.doll.root.position.y += 0.25;
    actor.doll.root.position.z -= 0.35;

    const outwardX = THREE.MathUtils.clamp(
      (actor.doll.root.position.x - village.londonEye.center.x) * 0.14,
      -2.0,
      2.0
    );
    const jumpVx = isPlayer
      ? outwardX * 0.6
      : outwardX + (Math.random() - 0.5) * 2.4;
    const jumpVz = isPlayer ? -5.8 : -(4.6 + Math.random() * 2.4);
    const jumpVy = isPlayer ? 7.4 : 6.2 + Math.random() * 2.2;

    actor.doll.root.rotation.set(0, Math.atan2(jumpVx, jumpVz), 0);
    actor.velocity.set(0, 0, 0);
    actor.knockVelocity.set(jumpVx, 0, jumpVz);
    actor.verticalVelocity = jumpVy;
    actor.isGrounded = false;
    actor.flyTimer = 0;
    actor.flyCooldown = Math.max(actor.flyCooldown, 4.5);
  }

  function exitFerrisWheelAsPlayer(): void {
    const actor = rabbits[activeIndex];
    if (!isPlayerOnFerrisWheel()) return;
    if (ferrisProposal.bigB === actor) {
      cancelFerrisProposal(true);
    }
    const st = ferrisRiders.get(actor);
    const isNearBottom =
      !st ||
      st.capsuleIndex < 0 ||
      village.londonEye.isCapsuleAtBoardingGate(st.capsuleIndex, FERRIS_BOTTOM_EXIT_TOLERANCE_RAD);
    ferrisRiders.delete(actor);
    actor.isOnFerrisWheel = false;

    if (isNearBottom || !st) {
      actor.doll.root.position.copy(village.londonEye.exitSpot);
      actor.doll.root.rotation.set(0, Math.PI, 0);
      actor.velocity.set(0, 0, 0);
      actor.knockVelocity.set(0, 0, 0);
      actor.verticalVelocity = 3.0;
      actor.isGrounded = false;
    } else {
      launchRabbitFromFerrisSeat(actor, st, true);
    }
    actor.dialogueCloud.showTemporaryLine(pickFerrisLine(t().ferris.exitLines), 2.8);
    updateFerrisHudText();
  }

  function toggleFerrisWheel(): void {
    if (isPlayerOnFerrisWheel()) {
      exitFerrisWheelAsPlayer();
    } else if (nearFerrisWheel) {
      enterFerrisWheelAsPlayer();
    }
  }

  function cycleFerrisSpeed(): void {
    if (!isPlayerOnFerrisWheel() && !nearFerrisWheel) return;
    village.londonEye.cycleSpeedMode();
    updateFerrisHudText();
  }

  function getEligibleFerrisNpcCandidates(): RabbitActor[] {
    const activeActor = rabbits[activeIndex];
    const boardingSpot = village.londonEye.boardingSpot;
    return rabbits
      .filter(
        (r) =>
          r !== activeActor &&
          !ferrisRiders.has(r) &&
          balloonRiders.get(r)?.phase !== 'riding' &&
          !(ferrisProposal.phase !== 'idle' && r === ferrisProposal.chunchun)
      )
      .sort(
        (a, b) =>
          a.doll.root.position.distanceToSquared(boardingSpot) -
          b.doll.root.position.distanceToSquared(boardingSpot)
      );
  }

  function enqueueNpcForFerrisWheel(
    actor: RabbitActor,
    pairId: number | null,
    invitedByPlayer = true,
    rideTimer = 999,
    minPodSpacing = 0
  ): void {
    detachNpcFromHotAirBalloon(actor, false);
    if (balloonFireworks.isActiveFor(actor)) {
      balloonFireworks.cancel(actor);
    }
    indoorOccupancy.abortDoorWalk(actor, 16);
    cancelRabbitHomeRoutine(actor);
    detachNpcForPhoto(actor);
    cancelNpcBbq(actor);
    cancelNpcPark(actor);
    cancelNpcPlazaBench(actor);
    cancelNpcPond(actor);
    cancelNpcMulledWine(actor);
    cancelNpcClothingStall(actor);
    if (actor.interactionMode !== 'none' || actor.inRingMatch) {
      clearInteraction(actor, false);
    }
    actor.inRingMatch = false;
    actor.ringState = 'none';
    actor.chapelDutyActive = false;
    actor.knockedDownTimer = 0;
    actor.kungfuPose = 'none';
    actor.kungfuTimer = 0;
    actor.laiseeTimer = 0;
    actor.laiseeTargetPos = null;
    actor.flyTimer = 0;
    actor.pauseTimer = 0;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.isOnFerrisWheel = true;

    ferrisQueue.push(actor);
    ferrisRiders.set(actor, {
      phase: 'queued',
      capsuleIndex: -1,
      seatIndex: 0,
      hopProgress: 0,
      hopStartPos: actor.doll.root.position.clone(),
      lineCooldown: 5 + Math.random() * 7,
      invitedByPlayer,
      rideTimer,
      pairId,
      minPodSpacing,
    });
  }

  const NIGHT_FERRIS_QUEUE_IDS = ['bean', 'velvet', 'maple'] as const;
  let prevIsNightForFerris = false;
  let lastSpacedFerrisCapsuleIndex = -1;

  function queueNightFerrisRabbits(): void {
    const activeActor = rabbits[activeIndex];
    lastSpacedFerrisCapsuleIndex = -1;
    let queuedAny = false;
    for (const id of NIGHT_FERRIS_QUEUE_IDS) {
      const actor = rabbits.find((r) => r.doll.config.id === id);
      if (!actor || actor === activeActor) continue;
      if (ferrisRiders.has(actor)) continue;
      if (balloonRiders.get(actor)?.phase === 'riding') continue;
      if (
        actor.indoorRoom !== null ||
        actor.isNpcDriving ||
        actor.isNpcBiking ||
        actor.isOnBus ||
        actor.isOnBoatTrip ||
        actor.isRepairingLamp ||
        actor.isReplacingBbqFood ||
        actor.isInStallEvent ||
        actor.isInCatwalkEvent ||
        actor.isInFounderPatrolEvent ||
        actor.isInDojoRaidEvent ||
        actor.talkingToPlayer ||
        actor.giftingWithPlayer ||
        actor.vehicleTransition
      ) {
        continue;
      }
      if (village.londonEye.getSpeedMode() === 'paused') {
        village.londonEye.setSpeedMode('normal');
      }
      // minPodSpacing = 3 -> skip 2 pods between each rabbit (e.g. pod 0, pod 15, pod 12)
      enqueueNpcForFerrisWheel(actor, null, false, 120 + Math.random() * 25, 3);
      actor.dialogueCloud.showTemporaryLine(pickFerrisLine(t().ferris.selfRideLines), 3.4);
      queuedAny = true;
    }
    if (queuedAny) {
      updateFerrisHudText();
    }
  }

  function callOneRabbitToFerrisWheel(): void {
    if (!isPlayerOnFerrisWheel() && !nearFerrisWheel) return;
    const target = getEligibleFerrisNpcCandidates()[0];
    if (!target) {
      updateFerrisHudText();
      return;
    }

    if (village.londonEye.getSpeedMode() === 'paused') {
      village.londonEye.setSpeedMode('normal');
    }

    const tr = t().ferris;
    enqueueNpcForFerrisWheel(target, null);
    target.dialogueCloud.showTemporaryLine(pickFerrisLine(tr.callLines), 3.2);
    updateFerrisHudText();
  }

  function callPairRabbitsToFerrisWheel(): void {
    if (!isPlayerOnFerrisWheel() && !nearFerrisWheel) return;
    const pair = getEligibleFerrisNpcCandidates().slice(0, 2);
    if (pair.length === 0) {
      updateFerrisHudText();
      return;
    }

    if (village.londonEye.getSpeedMode() === 'paused') {
      village.londonEye.setSpeedMode('normal');
    }

    const pairId = pair.length === 2 ? nextFerrisPairId++ : null;
    const tr = t().ferris;
    const lines = pair.length === 2 ? tr.pairCallLines : tr.callLines;
    pair.forEach((actor) => {
      enqueueNpcForFerrisWheel(actor, pairId);
      actor.dialogueCloud.showTemporaryLine(pickFerrisLine(lines), 3.2);
    });

    updateFerrisHudText();
  }

  function callAllRabbitsToFerrisWheel(): void {
    if (!isPlayerOnFerrisWheel() && !nearFerrisWheel) return;
    const candidates = getEligibleFerrisNpcCandidates();

    if (candidates.length === 0) {
      updateFerrisHudText();
      return;
    }

    // If the wheel was paused, resume normal rotation so capsules arrive smoothly for boarding!
    if (village.londonEye.getSpeedMode() === 'paused') {
      village.londonEye.setSpeedMode('normal');
    }

    const tr = t().ferris;
    candidates.forEach((actor, i) => {
      enqueueNpcForFerrisWheel(actor, null);
      if (i < 4) {
        actor.dialogueCloud.showTemporaryLine(pickFerrisLine(tr.callLines), 3.2);
      }
    });

    updateFerrisHudText();
  }

  function unloadAllFerrisRabbits(): void {
    if (ferrisProposal.phase !== 'idle') {
      cancelFerrisProposal(false);
    }
    const activeActor = rabbits[activeIndex];
    const exitBase = village.londonEye.exitSpot;
    let unloaded = 0;
    let deckExitIdx = 0;
    const toRemove: Array<[RabbitActor, FerrisRiderState]> = [];
    for (const [actor, st] of ferrisRiders.entries()) {
      if (actor !== activeActor) {
        toRemove.push([actor, st]);
      }
    }
    const tr = t().ferris;
    toRemove.forEach(([actor, st]) => {
      const qIdx = ferrisQueue.indexOf(actor);
      if (qIdx >= 0) ferrisQueue.splice(qIdx, 1);
      ferrisRiders.delete(actor);
      actor.isOnFerrisWheel = false;

      if (st.phase === 'queued') {
        actor.velocity.set(0, 0, 0);
        actor.knockVelocity.set(0, 0, 0);
        actor.verticalVelocity = 0;
        actor.pauseTimer = 0.6 + Math.random() * 1.0;
      } else {
        const isNearBottom =
          st.capsuleIndex < 0 ||
          village.londonEye.isCapsuleAtBoardingGate(st.capsuleIndex, FERRIS_BOTTOM_EXIT_TOLERANCE_RAD);
        if (isNearBottom) {
          // Fan bottom-gate rabbits cleanly along the promenade/plaza in front of the wheel
          const row = Math.floor(deckExitIdx / 6);
          const col = deckExitIdx % 6;
          deckExitIdx++;
          const fx = exitBase.x - 1.8 - col * 1.15;
          const fz = exitBase.z - 2.6 - row * 1.25;
          const fy = Math.max(getTerrainHeight(fx, fz), getLondonEyeFloorHeight(fx, fz));
          actor.doll.root.position.set(fx, fy, fz);
          actor.doll.root.rotation.set(0, Math.PI, 0);
          actor.velocity.set(0, 0, 0);
          actor.knockVelocity.set(0, 0, 0);
          actor.verticalVelocity = 0;
          actor.isGrounded = true;
          actor.pauseTimer = 0.8 + Math.random() * 1.4;
        } else {
          // Not near the bottom — leap straight out of the capsule seat!
          launchRabbitFromFerrisSeat(actor, st, false);
          actor.pauseTimer = 0.8 + Math.random() * 1.4;
        }
      }
      if (unloaded < 3) {
        actor.dialogueCloud.showTemporaryLine(pickFerrisLine(tr.exitLines), 3.0);
      }
      unloaded++;
    });
    updateFerrisHudText();
  }

  function updateFerrisWheelQueueAndBoarding(dt: number, elapsed: number): void {
    // Self-heal any rabbit left with isOnFerrisWheel=true but no active ferrisRiders entry
    for (const r of rabbits) {
      if (
        r.isOnFerrisWheel &&
        !ferrisRiders.has(r) &&
        !(ferrisProposal.phase !== 'idle' && r === ferrisProposal.chunchun)
      ) {
        r.isOnFerrisWheel = false;
      }
    }

    // Clean any stale entries from ferrisQueue
    for (let i = ferrisQueue.length - 1; i >= 0; i--) {
      const st = ferrisRiders.get(ferrisQueue[i]);
      if (!st || st.phase !== 'queued') {
        ferrisQueue.splice(i, 1);
      }
    }

    // Handle 大B's Ferris wheel proposal intro ("大關卡" cutscene) & ground wait-to-board-together!
    if (
      (ferrisProposal.phase === 'intro' || ferrisProposal.phase === 'calling') &&
      ferrisProposal.chunchun &&
      ferrisProposal.bigB
    ) {
      const bigB = ferrisProposal.bigB;
      const chunchun = ferrisProposal.chunchun;
      const spot = village.londonEye.boardingSpot;

      if (ferrisProposal.phase === 'intro') {
        ferrisProposal.timer += dt;
        // Typewriter reveal for the cinematic dialogue box
        if (ferrisProposal.introRevealedChars < ferrisProposal.introFullText.length) {
          ferrisProposal.introCharAccum += dt * 32;
          const nextCount = Math.min(
            ferrisProposal.introFullText.length,
            Math.floor(ferrisProposal.introCharAccum)
          );
          if (nextCount > ferrisProposal.introRevealedChars) {
            ferrisProposal.introRevealedChars = nextCount;
            cinemaDialogueTextEl.textContent = ferrisProposal.introFullText.slice(
              0,
              ferrisProposal.introRevealedChars
            );
          }
        }

        // Big B strikes a determined, blushing pose near the Ferris wheel during the cutscene
        const toWheelX = village.londonEye.center.x - bigB.doll.root.position.x;
        const toWheelZ = village.londonEye.center.z - bigB.doll.root.position.z;
        const heroYaw = Math.atan2(toWheelX, toWheelZ) + 0.35;
        const yawDiff = Math.atan2(
          Math.sin(heroYaw - bigB.doll.root.rotation.y),
          Math.cos(heroYaw - bigB.doll.root.rotation.y)
        );
        bigB.doll.root.rotation.y += yawDiff * (1 - Math.exp(-5 * dt));
        bigB.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          expression: 'blush',
        });

        // Chuen Chuen begins jogging toward the Ferris wheel area in the background, holding ~3.5m out until intro ends
        const cPos = chunchun.doll.root.position;
        const cdx = spot.x + 1.2 - cPos.x;
        const cdz = spot.z - 2.6 - cPos.z;
        const cDist = Math.hypot(cdx, cdz);
        if (cDist > 1.4) {
          const runSpeed = cDist > 9 ? 6.8 : 4.2;
          const step = Math.min(cDist - 1.2, runSpeed * dt);
          if (step > 0) {
            const nx = cdx / cDist;
            const nz = cdz / cDist;
            cPos.x += nx * step;
            cPos.z += nz * step;
            const floorY = Math.max(getTerrainHeight(cPos.x, cPos.z), getLondonEyeFloorHeight(cPos.x, cPos.z));
            cPos.y += (floorY - cPos.y) * (1 - Math.exp(-12 * dt));
            const targetYaw = Math.atan2(nx, nz);
            const diff = Math.atan2(
              Math.sin(targetYaw - chunchun.doll.root.rotation.y),
              Math.cos(targetYaw - chunchun.doll.root.rotation.y)
            );
            chunchun.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
            chunchun.doll.updateAnimation({
              dt,
              elapsed,
              speed: runSpeed,
              maxSpeed: 6.8,
              verticalVelocity: 0,
              isGrounded: true,
              justLanded: false,
              expression: 'happy',
            });
          }
        } else {
          chunchun.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            expression: 'happy',
          });
        }
      } else {
        // Phase 'calling': Big B waits on the boarding deck for Chuen Chuen, then they board together!
        const bigBWaitX = spot.x - 0.72;
        const bigBWaitZ = spot.z;
        const bPos = bigB.doll.root.position;
        const bdx = bigBWaitX - bPos.x;
        const bdz = bigBWaitZ - bPos.z;
        const bDist = Math.hypot(bdx, bdz);

        if (bDist > 0.35) {
          const walkSpeed = bDist > 4 ? 5.2 : 3.6;
          const step = Math.min(bDist, walkSpeed * dt);
          const nx = bdx / bDist;
          const nz = bdz / bDist;
          bPos.x += nx * step;
          bPos.z += nz * step;
          const floorY = Math.max(getTerrainHeight(bPos.x, bPos.z), getLondonEyeFloorHeight(bPos.x, bPos.z));
          bPos.y += (floorY - bPos.y) * (1 - Math.exp(-12 * dt));
          const targetYaw = Math.atan2(nx, nz);
          const diff = Math.atan2(
            Math.sin(targetYaw - bigB.doll.root.rotation.y),
            Math.cos(targetYaw - bigB.doll.root.rotation.y)
          );
          bigB.doll.root.rotation.y += diff * (1 - Math.exp(-12 * dt));
          bigB.doll.updateAnimation({
            dt,
            elapsed,
            speed: walkSpeed,
            maxSpeed: 5.2,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            expression: 'blush',
          });
        } else {
          // Big B is in position on the boarding deck — face Chuen Chuen excitedly while waiting!
          const floorY = Math.max(getTerrainHeight(bPos.x, bPos.z), getLondonEyeFloorHeight(bPos.x, bPos.z));
          bPos.y += (floorY - bPos.y) * (1 - Math.exp(-12 * dt));
          const lookX = chunchun.doll.root.position.x - bPos.x;
          const lookZ = chunchun.doll.root.position.z - bPos.z;
          if (Math.hypot(lookX, lookZ) > 0.05) {
            const targetYaw = Math.atan2(lookX, lookZ);
            const diff = Math.atan2(
              Math.sin(targetYaw - bigB.doll.root.rotation.y),
              Math.cos(targetYaw - bigB.doll.root.rotation.y)
            );
            bigB.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
          }
          bigB.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            expression: 'blush',
          });
        }

        const ccWaitX = spot.x + 0.72;
        const ccWaitZ = spot.z;
        const cPos = chunchun.doll.root.position;
        const cdx = ccWaitX - cPos.x;
        const cdz = ccWaitZ - cPos.z;
        const cDist = Math.hypot(cdx, cdz);

        if (cDist > 0.75) {
          const runSpeed = cDist > 8 ? 7.4 : 5.4;
          const step = Math.min(cDist, runSpeed * dt);
          const nx = cdx / cDist;
          const nz = cdz / cDist;
          cPos.x += nx * step;
          cPos.z += nz * step;
          const floorY = Math.max(getTerrainHeight(cPos.x, cPos.z), getLondonEyeFloorHeight(cPos.x, cPos.z));
          cPos.y += (floorY - cPos.y) * (1 - Math.exp(-12 * dt));

          const targetYaw = Math.atan2(nx, nz);
          const diff = Math.atan2(
            Math.sin(targetYaw - chunchun.doll.root.rotation.y),
            Math.cos(targetYaw - chunchun.doll.root.rotation.y)
          );
          chunchun.doll.root.rotation.y += diff * (1 - Math.exp(-12 * dt));
          chunchun.doll.updateAnimation({
            dt,
            elapsed,
            speed: runSpeed,
            maxSpeed: 7.4,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            expression: 'happy',
          });
        } else {
          chunchun.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            expression: 'happy',
          });
        }

        // Once both Big B and Chuen Chuen have arrived at the boarding deck, board a private capsule TOGETHER!
        if (bDist <= 0.85 && cDist <= 1.05) {
          village.londonEye.updateMatrixWorld();
          let targetCap = village.londonEye.findClosestBottomCapsule(
            (idx) => countCapsuleRiders(idx) === 0
          );
          if (targetCap < 0) {
            targetCap = village.londonEye.findClosestBottomCapsule(() => true);
          }
          if (targetCap >= 0) {
            // Politely relocate any NPCs in this capsule so Big B and Chuen Chuen share it privately
            for (const [otherActor, otherSt] of ferrisRiders.entries()) {
              if (
                otherActor !== bigB &&
                otherActor !== chunchun &&
                otherSt.capsuleIndex === targetCap &&
                (otherSt.phase === 'riding' || otherSt.phase === 'boarding')
              ) {
                let altCap = village.londonEye.findClosestBottomCapsule(
                  (idx) => idx !== targetCap && countCapsuleRiders(idx) === 0
                );
                if (altCap < 0) {
                  altCap = village.londonEye.findClosestBottomCapsule(
                    (idx) => idx !== targetCap && findFreeSeatInCapsule(idx) >= 0
                  );
                }
                if (altCap >= 0) {
                  const altSeat = findFreeSeatInCapsule(altCap);
                  if (altSeat !== -1) {
                    otherSt.capsuleIndex = altCap;
                    otherSt.seatIndex = altSeat;
                  } else {
                    detachNpcFromFerrisWheel(otherActor, true);
                  }
                } else {
                  detachNpcFromFerrisWheel(otherActor, true);
                }
              }
            }

            const qIdxB = ferrisQueue.indexOf(bigB);
            if (qIdxB >= 0) ferrisQueue.splice(qIdxB, 1);

            bigB.isOnFerrisWheel = true;
            bigB.velocity.set(0, 0, 0);
            bigB.verticalVelocity = 0;
            bigB.isGrounded = true;
            ferrisRiders.set(bigB, {
              phase: 'boarding',
              capsuleIndex: targetCap,
              seatIndex: 0,
              hopProgress: 0,
              hopStartPos: bPos.clone(),
              lineCooldown: 99,
              invitedByPlayer: true,
              rideTimer: 999,
            });

            chunchun.isOnFerrisWheel = true;
            chunchun.velocity.set(0, 0, 0);
            chunchun.verticalVelocity = 0;
            chunchun.isGrounded = true;
            ferrisRiders.set(chunchun, {
              phase: 'boarding',
              capsuleIndex: targetCap,
              seatIndex: 1,
              hopProgress: 0,
              hopStartPos: cPos.clone(),
              lineCooldown: 99,
              invitedByPlayer: true,
              rideTimer: 999,
            });

            ferrisProposal.capsuleIndex = targetCap;
            ferrisProposal.phase = 'boarding';
            ferrisProposal.timer = 0;
            const tr = t().ferris;
            bigB.dialogueCloud.showTemporaryLine(tr.proposeBigBBoardLine, 3.4);
            chunchun.dialogueCloud.showTemporaryLine(tr.proposeChunChunHopInLine, 3.4);
            updateFerrisHudText();
          }
        }
      }
    }

    // Autonomous NPC rabbits occasionally wander over to ride the Rabbit Eye by themselves!
    ferrisAutoSpawnTimer -= dt;
    if (ferrisAutoSpawnTimer <= 0) {
      ferrisAutoSpawnTimer = 14 + Math.random() * 10;
      const activeActor = rabbits[activeIndex];
      let autoCount = 0;
      for (const [r, st] of ferrisRiders.entries()) {
        if (r !== activeActor && !st.invitedByPlayer) autoCount++;
      }
      if (ferrisQueue.length === 0 && autoCount < 4 && village.londonEye.getSpeedMode() !== 'paused') {
        const boardingSpot = village.londonEye.boardingSpot;
        const pool = rabbits.filter(
          (r) =>
            r !== activeActor &&
            !ferrisRiders.has(r) &&
            !balloonRiders.has(r) &&
            !r.isOnOutdoorRide &&
            !r.staysAtHome &&
            r.indoorRoom === null &&
            !r.isWalkingToIndoorDoor &&
            r.homeRoutine === 'out' &&
            !r.chapelDutyActive &&
            !r.talkingToPlayer &&
            !r.giftingWithPlayer &&
            r.giftReactionTimer <= 0 &&
            !r.photoPoseActive &&
            !r.isNpcDriving &&
            !r.isNpcBiking &&
            !r.isOnBus &&
            !r.isRepairingLamp &&
            !r.isReplacingBbqFood &&
            !r.isLaunchingFireworks &&
            !r.isInStallEvent &&
            !r.isInCatwalkEvent &&
            !r.isInFounderPatrolEvent &&
            !r.isInDojoRaidEvent &&
            !r.clothingStallServingPlayer &&
            !r.vehicleTransition &&
            !r.inRingMatch &&
            r.bbqState === 'none' &&
            r.parkState === 'none' &&
            r.pondState === 'none' &&
            r.mulledWineState === 'none' &&
            r.clothingStallState === 'none' &&
            r.plazaBenchState === 'none' &&
            r.interactionMode === 'none' &&
            r.knockedDownTimer <= 0
        );
        if (pool.length > 0) {
          // Prefer closer idle bunnies with a bit of randomness so different rabbits visit!
          pool.sort(
            (a, b) =>
              a.doll.root.position.distanceToSquared(boardingSpot) -
              b.doll.root.position.distanceToSquared(boardingSpot)
          );
          const pickIdx = Math.floor(Math.random() * Math.min(4, pool.length));
          const chosen = pool[pickIdx];
          chosen.isOnFerrisWheel = true;
          chosen.pauseTimer = 0;
          chosen.velocity.set(0, 0, 0);
          ferrisQueue.push(chosen);
          ferrisRiders.set(chosen, {
            phase: 'queued',
            capsuleIndex: -1,
            seatIndex: 0,
            hopProgress: 0,
            hopStartPos: chosen.doll.root.position.clone(),
            lineCooldown: 6 + Math.random() * 6,
            invitedByPlayer: false,
            rideTimer: 32 + Math.random() * 20,
          });
          chosen.dialogueCloud.showTemporaryLine(pickFerrisLine(t().ferris.selfRideLines), 3.0);
        }
      }
    }

    village.londonEye.setBoardingBoost(ferrisQueue.length > 0);

    // Move queued rabbits neatly into single-file order along the London Eye queue promenade
    const queueSpots = village.londonEye.queueSpots;
    for (let qIdx = 0; qIdx < ferrisQueue.length; qIdx++) {
      const actor = ferrisQueue[qIdx];
      const spot = queueSpots[Math.min(qIdx, queueSpots.length - 1)];
      const pos = actor.doll.root.position;
      const dx = spot.x - pos.x;
      const dz = spot.z - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.22) {
        const walkSpeed = dist > 6.5 ? 5.6 : 3.2;
        const step = Math.min(dist, walkSpeed * dt);
        const nx = dx / dist;
        const nz = dz / dist;
        pos.x += nx * step;
        pos.z += nz * step;

        // Smoothly follow ramp/deck elevation when near the boarding deck, or floor/terrain height elsewhere
        const nearDeck = dist < 3.5 && qIdx < 6;
        const targetY = nearDeck
          ? spot.y
          : Math.max(
              getTerrainHeight(pos.x, pos.z),
              getLondonEyeFloorHeight(pos.x, pos.z),
              getBalloonFieldFloorHeight(pos.x, pos.z)
            );
        pos.y += (targetY - pos.y) * (1 - Math.exp(-12 * dt));

        const targetYaw = Math.atan2(nx, nz);
        const diff = Math.atan2(
          Math.sin(targetYaw - actor.doll.root.rotation.y),
          Math.cos(targetYaw - actor.doll.root.rotation.y)
        );
        actor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
        actor.doll.updateAnimation({
          dt,
          elapsed,
          speed: walkSpeed,
          maxSpeed: 5.6,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
        });
      } else {
        // Arrived at queue spot — face the rabbit ahead (or face the boarding wheel for spot 0)
        pos.y += (spot.y - pos.y) * (1 - Math.exp(-12 * dt));
        let lookX = village.londonEye.center.x - pos.x;
        let lookZ = village.londonEye.center.z - pos.z;
        if (qIdx > 0) {
          const ahead = queueSpots[Math.min(qIdx - 1, queueSpots.length - 1)];
          lookX = ahead.x - pos.x;
          lookZ = ahead.z - pos.z;
        }
        if (Math.hypot(lookX, lookZ) > 0.05) {
          const targetYaw = Math.atan2(lookX, lookZ);
          const diff = Math.atan2(
            Math.sin(targetYaw - actor.doll.root.rotation.y),
            Math.cos(targetYaw - actor.doll.root.rotation.y)
          );
          actor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
        }
        actor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
        });
      }
    }

    // Sequential boarding: solo rabbits board one-by-one, while paired rabbits hop into the same capsule together!
    let someoneBoarding = false;
    for (const st of ferrisRiders.values()) {
      if (st.phase === 'boarding') {
        someoneBoarding = true;
        break;
      }
    }
    if (!someoneBoarding && ferrisQueue.length > 0) {
      const front = ferrisQueue[0];
      const frontState = ferrisRiders.get(front);
      const gateSpot = queueSpots[0];
      const distToGate = Math.hypot(
        front.doll.root.position.x - gateSpot.x,
        front.doll.root.position.z - gateSpot.z
      );
      if (frontState && distToGate < 1.25) {
        const partner = ferrisQueue.length >= 2 ? ferrisQueue[1] : undefined;
        const partnerState = partner ? ferrisRiders.get(partner) : undefined;
        const isPairedFront =
          frontState.pairId != null &&
          partner !== undefined &&
          partnerState !== undefined &&
          partnerState.pairId === frontState.pairId;

        if (isPairedFront) {
          const partnerSpot = queueSpots[1] ?? gateSpot;
          const distPartnerToSpot = Math.hypot(
            partner.doll.root.position.x - partnerSpot.x,
            partner.doll.root.position.z - partnerSpot.z
          );
          if (distPartnerToSpot < 1.5) {
            const emptyCapIdx = village.londonEye.findBoardingCapsule(
              (idx) => countCapsuleRiders(idx) === 0,
              0.24
            );
            if (emptyCapIdx >= 0) {
              ferrisQueue.splice(0, 2);
              frontState.phase = 'boarding';
              frontState.capsuleIndex = emptyCapIdx;
              frontState.seatIndex = 0;
              frontState.hopProgress = 0;
              frontState.hopStartPos.copy(front.doll.root.position);
              frontState.pairId = null;

              partnerState.phase = 'boarding';
              partnerState.capsuleIndex = emptyCapIdx;
              partnerState.seatIndex = 1;
              partnerState.hopProgress = 0;
              partnerState.hopStartPos.copy(partner.doll.root.position);
              partnerState.pairId = null;

              front.dialogueCloud.showTemporaryLine(pickFerrisLine(t().ferris.boardLines), 2.8);
              updateFerrisHudText();
            } else {
              // If every capsule already has at least 1 rider, fall back to boarding individually so the queue never stalls
              const hasAnyEmptyCapsule = village.londonEye.capsules.some(
                (c) => countCapsuleRiders(c.index) === 0
              );
              if (!hasAnyEmptyCapsule) {
                const capIdx = village.londonEye.findBoardingCapsule(
                  (idx) => findFreeSeatInCapsule(idx) >= 0,
                  0.24
                );
                if (capIdx >= 0) {
                  const seatIdx = findFreeSeatInCapsule(capIdx);
                  if (seatIdx !== -1) {
                    ferrisQueue.shift();
                    frontState.phase = 'boarding';
                    frontState.capsuleIndex = capIdx;
                    frontState.seatIndex = seatIdx;
                    frontState.hopProgress = 0;
                    frontState.hopStartPos.copy(front.doll.root.position);
                    frontState.pairId = null;
                    front.dialogueCloud.showTemporaryLine(pickFerrisLine(t().ferris.boardLines), 2.8);
                    updateFerrisHudText();
                  }
                }
              }
            }
          }
        } else {
          const minSpacing = frontState.minPodSpacing ?? 0;
          const totalCaps = village.londonEye.capsules.length;
          const matchesPodSpacing = (idx: number): boolean => {
            if (minSpacing <= 0 || lastSpacedFerrisCapsuleIndex < 0) return true;
            const rawDiff = Math.abs(idx - lastSpacedFerrisCapsuleIndex) % totalCaps;
            const circularDiff = Math.min(rawDiff, totalCaps - rawDiff);
            return circularDiff >= minSpacing;
          };
          const hasSpacedEmptyCapsule =
            minSpacing > 0 &&
            village.londonEye.capsules.some(
              (c) => countCapsuleRiders(c.index) === 0 && matchesPodSpacing(c.index)
            );

          // Prefer completely empty capsule at the boarding gate so rabbits spread across all 18 capsules!
          let capIdx = hasSpacedEmptyCapsule
            ? village.londonEye.findBoardingCapsule(
                (idx) => countCapsuleRiders(idx) === 0 && matchesPodSpacing(idx),
                0.24
              )
            : village.londonEye.findBoardingCapsule((idx) => countCapsuleRiders(idx) === 0, 0.24);
          if (capIdx < 0 && !hasSpacedEmptyCapsule) {
            capIdx = village.londonEye.findBoardingCapsule((idx) => findFreeSeatInCapsule(idx) >= 0, 0.24);
          }
          if (capIdx >= 0) {
            const seatIdx = findFreeSeatInCapsule(capIdx);
            if (seatIdx !== -1) {
              ferrisQueue.shift();
              frontState.phase = 'boarding';
              frontState.capsuleIndex = capIdx;
              frontState.seatIndex = seatIdx;
              frontState.hopProgress = 0;
              frontState.hopStartPos.copy(front.doll.root.position);
              frontState.pairId = null;
              if (minSpacing > 0) {
                lastSpacedFerrisCapsuleIndex = capIdx;
              }
              front.dialogueCloud.showTemporaryLine(pickFerrisLine(t().ferris.boardLines), 2.8);
              updateFerrisHudText();
            }
          }
        }
      }
    }
  }

  const BALLOON_FERRIS_WAVE_DIST = 68.0;
  /** Minimum Ferris wheel capsule height (~2/5 of the ~38.4m wheel height) before rabbits or L auto-view greet passing balloons. */
  const FERRIS_WAVE_MIN_HEIGHT = 15.4;
  const balloonWaveCooldowns = new WeakMap<RabbitActor, number>();
  const coupleBalloonWaveCooldowns = new WeakMap<RabbitActor, number>();
  const balloonCloudBlowCooldowns = new WeakMap<RabbitActor, number>();
  const nearFerrisBalloonIndices = new Set<number>();
  const balloonWaveTargetPos = new Map<number, THREE.Vector3>();
  const balloonWaveTargetDistSq = new Map<number, number>();
  const occupiedFerrisCapsuleSet = new Set<number>();
  const occupiedFerrisCapsules: number[] = [];
  const waveBalloonTmpPos = new THREE.Vector3();

  const FERRIS_WAVE_COUPLE_LINES_ZH = [
    '王柏然！梁敏嬋！我哋喺摩天輪呀～👋🎡✨',
    '喂～王柏然夫婦你好呀！揮手揮手！👋🎈',
    '嘩！係王柏然同梁敏嬋喺熱氣球呀！哈囉～👋💖',
  ];
  const FERRIS_WAVE_COUPLE_LINES_EN = [
    'Pak Yin! Man Sim! We are on the Ferris wheel~ 👋🎡✨',
    'Hey Pak Yin & Man Sim! Waving to you two! 👋🎈',
    'Whoa, it is Pak Yin & Man Sim in the balloon! Hiii~ 👋💖',
  ];
  const FERRIS_WAVE_LINES_ZH = [
    '喂～熱氣球上面嘅朋友你好呀！👋🎈',
    '好近呀！哈囉～揮手揮手！👋✨',
    '嘩！熱氣球喺隔離飛過呀！👋🎡',
  ];
  const FERRIS_WAVE_LINES_EN = [
    'Hey up there in the balloon! 👋🎈',
    'So close! Hiii~ waving! 👋✨',
    'Whoa! Balloon gliding right past us! 👋🎡',
  ];
  const BALLOON_WAVE_LINES_ZH = [
    '摩天輪上面嘅朋友哈囉～👋🎡',
    '我哋喺隔離飛過呀～揮手！👋🎈',
    '好高好近呀！你好呀～👋✨',
  ];
  const BALLOON_WAVE_LINES_EN = [
    'Hiii Ferris wheel friends! 👋🎡',
    'Waving as we glide right by! 👋🎈',
    'Sky-high hello to the wheel! 👋✨',
  ];

  function syncFerrisRidersToCapsules(dt: number, elapsed: number): void {
    nearFerrisBalloonIndices.clear();
    balloonWaveTargetPos.clear();
    balloonWaveTargetDistSq.clear();
    occupiedFerrisCapsuleSet.clear();
    occupiedFerrisCapsules.length = 0;
    const nightSpotAmount = skyAtmosphere.state.lampFactor;
    for (let i = 0; i < rabbits.length; i++) {
      const r = rabbits[i];
      const rSt = ferrisRiders.get(r);
      const onPod = rSt !== undefined && (rSt.phase === 'riding' || rSt.phase === 'boarding');
      const bSt = balloonRiders.get(r);
      const onBalloon = bSt !== undefined && (bSt.phase === 'riding' || bSt.phase === 'boarding');
      const spotLevel = onPod ? nightSpotAmount : onBalloon ? nightSpotAmount * 0.58 : 0;
      r.doll.setFerrisSpotlight(spotLevel);
    }
    if (ferrisRiders.size === 0) {
      village.londonEye.setOccupiedCapsules(occupiedFerrisCapsules);
      return;
    }
    village.londonEye.updateMatrixWorld();

    for (const st of ferrisRiders.values()) {
      if ((st.phase === 'riding' || st.phase === 'boarding') && st.capsuleIndex >= 0) {
        if (!occupiedFerrisCapsuleSet.has(st.capsuleIndex)) {
          occupiedFerrisCapsuleSet.add(st.capsuleIndex);
          occupiedFerrisCapsules.push(st.capsuleIndex);
        }
      }
    }
    village.londonEye.setOccupiedCapsules(occupiedFerrisCapsules);
    const tr = t().ferris;
    const angularSpeed = village.londonEye.getAngularSpeed();
    const isTurboSpinning = angularSpeed > 1.35;
    const activeActor = rabbits[activeIndex];
    const autoDisembarkList: RabbitActor[] = [];

    for (const [actor, st] of ferrisRiders.entries()) {
      if (st.phase === 'queued') continue;
      const cap = village.londonEye.capsules[st.capsuleIndex];
      if (!cap) continue;
      const seatAnchor = cap.seats[st.seatIndex];
      seatAnchor.getWorldPosition(ferrisTmpPos);
      // Center single riders neatly on the bench; offset side-by-side when 2 rabbits share a pod
      if (countCapsuleRiders(st.capsuleIndex) <= 1) {
        cap.group.getWorldPosition(ferrisCapPos);
        ferrisTmpPos.x = ferrisCapPos.x;
      }
      // Adjust vertical seat offset by rabbit scale & outfit so every bunny sits flush on the bench!
      ferrisTmpPos.y -= actor.doll.getSeatedRootOffset();

      if (st.phase === 'boarding') {
        const hopDist = st.hopStartPos.distanceTo(ferrisTmpPos);
        const hopDuration = hopDist > 4.0 ? 0.85 : 0.45;
        const arcHeight = Math.min(2.6, 0.65 + Math.max(0, hopDist - 2.0) * 0.12);
        st.hopProgress = Math.min(1, st.hopProgress + dt / hopDuration);
        const eased = 1 - Math.pow(1 - st.hopProgress, 2);
        actor.doll.root.position.lerpVectors(st.hopStartPos, ferrisTmpPos, eased);
        actor.doll.root.position.y += Math.sin(st.hopProgress * Math.PI) * arcHeight;
        actor.doll.root.rotation.set(0, Math.PI, 0);
        actor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: st.hopProgress < 0.5 ? 2.5 : -2.5,
          isGrounded: false,
          justLanded: st.hopProgress >= 1,
        });
        if (st.hopProgress >= 1) {
          st.phase = 'riding';
        }
      } else {
        // High-speed turbo mode builds up rabbit dizziness (stars, head wobble, funny dizzy bubbles!)
        if (isTurboSpinning) {
          actor.dizzy = Math.min(1, actor.dizzy + dt * 0.22);
          if (actor.dizzy >= 0.35 && actor.dizzyLineStage < 1) {
            actor.dizzyLineStage = 1;
            actor.dialogueCloud.showTemporaryLine(pickFerrisLine(tr.dizzyLines1), 3.0);
          } else if (actor.dizzy >= 0.72 && actor.dizzyLineStage < 2) {
            actor.dizzyLineStage = 2;
            actor.dialogueCloud.showTemporaryLine(pickFerrisLine(tr.dizzyLines2), 3.2);
          }
        }

        const isProposalBigB =
          ferrisProposal.phase !== 'idle' && ferrisProposal.bigB === actor;
        const isProposalChunchun =
          ferrisProposal.phase !== 'idle' && ferrisProposal.chunchun === actor;
        const isRomanticMoment =
          ferrisProposal.phase === 'proposing' || ferrisProposal.phase === 'accepted';
        const isBigBProposing = isProposalBigB && isRomanticMoment;

        let proposalExpr: 'happy' | 'blush' | 'surprised' | 'sleepy' | undefined;
        if (isProposalBigB) {
          if (isRomanticMoment) proposalExpr = 'blush';
          else if (ferrisProposal.phase === 'forgot' && ferrisProposal.subStage >= 1) proposalExpr = 'surprised';
        } else if (isProposalChunchun) {
          if (ferrisProposal.phase === 'proposing') proposalExpr = 'surprised';
          else if (ferrisProposal.phase === 'accepted') proposalExpr = 'blush';
          else if (ferrisProposal.phase === 'forgot') proposalExpr = 'sleepy';
        }

        // Check if an airborne hot air balloon is gliding right beside this Ferris wheel capsule
        // (only once the rabbit's pod has risen above 2/5 of the Ferris wheel's height)!
        // Priority #1: if 王柏然 is riding a balloon within Ferris wheel sightline, always wave toward him
        // even if another hot air balloon is closer.
        let wavingAtBalloon = false;
        let wavingAtCoupleBalloon = false;
        let waveFaceYaw: number | null = null;
        const coupleBalloonIdx = balloonCouple.getRidingBalloonIndex();
        const isWangInBalloon =
          coupleBalloonIdx >= 0 &&
          balloonCouple.getPhase() === 'riding' &&
          balloonCouple.wang.root.visible;
        const podHeight = village.londonEye.getCapsuleHeight(st.capsuleIndex);
        if (
          !isTurboSpinning &&
          !isBigBProposing &&
          !isRomanticMoment &&
          podHeight >= FERRIS_WAVE_MIN_HEIGHT
        ) {
          const maxWaveDistSq = BALLOON_FERRIS_WAVE_DIST * BALLOON_FERRIS_WAVE_DIST;
          let closestBalloonDistSq = Infinity;
          const balloons = village.balloonField.balloons;
          for (let bIdx = 0; bIdx < balloons.length; bIdx++) {
            const b = balloons[bIdx];
            if (b.getAltitude() <= 4.0) continue;
            b.getWorldPosition(waveBalloonTmpPos);
            const dSq = ferrisTmpPos.distanceToSquared(waveBalloonTmpPos);
            if (dSq <= maxWaveDistSq) {
              nearFerrisBalloonIndices.add(bIdx);
              const prevBest = balloonWaveTargetDistSq.get(bIdx) ?? Infinity;
              if (dSq < prevBest) {
                balloonWaveTargetDistSq.set(bIdx, dSq);
                balloonWaveTargetPos.set(bIdx, ferrisTmpPos.clone());
              }
              if (isWangInBalloon && bIdx === coupleBalloonIdx) {
                wavingAtCoupleBalloon = true;
                wavingAtBalloon = true;
                waveFaceYaw = Math.atan2(
                  waveBalloonTmpPos.x - ferrisTmpPos.x,
                  waveBalloonTmpPos.z - ferrisTmpPos.z
                );
              } else if (!wavingAtCoupleBalloon && dSq < closestBalloonDistSq) {
                closestBalloonDistSq = dSq;
                wavingAtBalloon = true;
                waveFaceYaw = Math.atan2(
                  waveBalloonTmpPos.x - ferrisTmpPos.x,
                  waveBalloonTmpPos.z - ferrisTmpPos.z
                );
              }
            }
          }
        }

        // Seated comfortably facing straight forward (North, -Z), angling toward each other during proposal,
        // or turning cheerfully to wave at a nearby passing hot air balloon!
        actor.doll.root.position.copy(ferrisTmpPos);
        const turnInward =
          (isProposalBigB || isProposalChunchun) && (isRomanticMoment || ferrisProposal.phase === 'forgot')
            ? st.seatIndex === 0
              ? -0.52
              : 0.52
            : 0;
        actor.doll.root.rotation.set(0, waveFaceYaw ?? Math.PI + turnInward, 0);
        actor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: true,
          proposing: isBigBProposing,
          waving: wavingAtBalloon,
          expression: proposalExpr ?? (wavingAtBalloon ? 'happy' : undefined),
          dizzy: actor.dizzy,
        });

        if (wavingAtBalloon && !balloonCinemaCamEnabled) {
          if (wavingAtCoupleBalloon) {
            const nextCoupleWaveAt = coupleBalloonWaveCooldowns.get(actor) ?? 0;
            const rabbitDisplayName =
              t().rabbitNames[actor.doll.config.id] ?? actor.doll.config.name;
            if (elapsed >= nextCoupleWaveAt) {
              const coupleLines =
                getLocale() === 'en' ? FERRIS_WAVE_COUPLE_LINES_EN : FERRIS_WAVE_COUPLE_LINES_ZH;
              actor.dialogueCloud.showTemporaryLine(
                coupleLines[Math.floor(Math.random() * coupleLines.length)],
                3.8
              );
              coupleBalloonWaveCooldowns.set(actor, elapsed + 16 + Math.random() * 6);
            }
            balloonCouple.greetFerrisRabbit(rabbitDisplayName, false, ferrisTmpPos);
          } else {
            const nextWaveAt = balloonWaveCooldowns.get(actor) ?? 0;
            if (elapsed >= nextWaveAt && !actor.dialogueCloud.isVisiblyShowing()) {
              const lines = getLocale() === 'en' ? FERRIS_WAVE_LINES_EN : FERRIS_WAVE_LINES_ZH;
              actor.dialogueCloud.showTemporaryLine(
                lines[Math.floor(Math.random() * lines.length)],
                3.2
              );
              balloonWaveCooldowns.set(actor, elapsed + 14 + Math.random() * 6);
            }
          }
        }

        // Autonomous NPC riders gracefully disembark once their ride timer finishes & pod reaches the bottom gate
        if (actor !== activeActor && !st.invitedByPlayer) {
          st.rideTimer -= dt;
          if (st.rideTimer <= 0 && !isTurboSpinning && village.londonEye.isCapsuleAtBoardingGate(st.capsuleIndex, 0.24)) {
            autoDisembarkList.push(actor);
            continue;
          }
        }

        // Occasional cheerful sightseeing speech bubble near the top of the wheel (when not dizzy, mid-proposal, or chatting with pod-mate)!
        if (!isTurboSpinning && !isProposalBigB && !isProposalChunchun && !seatedChatter.isInSeatedGroup(actor)) {
          st.lineCooldown -= dt;
          if (st.lineCooldown <= 0) {
            const height = village.londonEye.getCapsuleHeight(st.capsuleIndex);
            if (height > 17 && !actor.dialogueCloud.isVisiblyShowing()) {
              actor.dialogueCloud.showTemporaryLine(pickFerrisLine(tr.rideLines), 3.6);
              st.lineCooldown = 14 + Math.random() * 14;
            } else {
              st.lineCooldown = 3 + Math.random() * 4;
            }
          }
        }
      }
    }

    for (const actor of autoDisembarkList) {
      detachNpcFromFerrisWheel(actor, true);
      actor.dialogueCloud.showTemporaryLine(pickFerrisLine(tr.exitLines), 2.8);
      actor.pauseTimer = 1.0 + Math.random() * 1.5;
    }

    // Advance 大B & 蠢蠢 Ferris wheel proposal story beats (top ring reveal -> YES! -> bottom amnesia!)
    if (
      ferrisProposal.phase !== 'idle' &&
      ferrisProposal.phase !== 'intro' &&
      ferrisProposal.phase !== 'calling'
    ) {
      const bigB = ferrisProposal.bigB;
      const chunchun = ferrisProposal.chunchun;
      const bigBSt = bigB ? ferrisRiders.get(bigB) : undefined;
      const ccSt = chunchun ? ferrisRiders.get(chunchun) : undefined;
      if (!bigB || !chunchun || !bigBSt || !ccSt) {
        cancelFerrisProposal(true);
      } else if (ferrisProposal.phase === 'boarding') {
        if (bigBSt.phase === 'riding' && ccSt.phase === 'riding') {
          ferrisProposal.phase = 'rising';
          ferrisProposal.timer = 0;
          updateFerrisHudText();
        }
      } else if (ferrisProposal.phase === 'rising') {
        if (isCapsuleAtTop(ferrisProposal.capsuleIndex, 0.34)) {
          ferrisProposal.phase = 'proposing';
          ferrisProposal.timer = 0;
          ferrisProposal.subStage = 0;
          bigB.doll.setProposalRingVisible(true);
          bigB.dialogueCloud.showTemporaryLine(tr.proposeTopAskLine, 4.4);
          voiceTtsSystem.playLine('heartie', getLocale(), tr.proposeTopAskLine);
          updateFerrisHudText();
        }
      } else if (ferrisProposal.phase === 'proposing') {
        ferrisProposal.timer += dt;
        if (ferrisProposal.timer >= 2.6) {
          ferrisProposal.phase = 'accepted';
          ferrisProposal.timer = 0;
          ferrisProposal.subStage = 0;
          chunchun.dialogueCloud.showTemporaryLine(tr.proposeTopYesLine, 4.4);
          voiceTtsSystem.playLine('willow', getLocale(), tr.proposeTopYesLine);
          updateFerrisHudText();
        }
      } else if (ferrisProposal.phase === 'accepted') {
        ferrisProposal.timer += dt;
        if (ferrisProposal.subStage === 0 && ferrisProposal.timer >= 3.2) {
          ferrisProposal.subStage = 1;
          bigB.dialogueCloud.showTemporaryLine(tr.proposeTopBigBHappyLine, 3.8);
          voiceTtsSystem.playLine('heartie', getLocale(), tr.proposeTopBigBHappyLine);
        } else if (ferrisProposal.subStage === 1 && ferrisProposal.timer >= 6.4) {
          ferrisProposal.subStage = 2;
          chunchun.dialogueCloud.showTemporaryLine(tr.proposeTopPromiseLine, 3.8);
          voiceTtsSystem.playLine('willow', getLocale(), tr.proposeTopPromiseLine);
        }
        if (village.londonEye.isCapsuleAtBoardingGate(ferrisProposal.capsuleIndex, 0.35)) {
          ferrisProposal.phase = 'forgot';
          ferrisProposal.timer = 0;
          ferrisProposal.subStage = 0;
          bigB.doll.setProposalRingVisible(false);
          const forgetLine = pickFerrisLine(tr.proposeBottomForgetLines);
          chunchun.dialogueCloud.showTemporaryLine(forgetLine, 4.4);
          voiceTtsSystem.playLine('willow', getLocale(), forgetLine);
          updateFerrisHudText();
        }
      } else if (ferrisProposal.phase === 'forgot') {
        ferrisProposal.timer += dt;
        if (ferrisProposal.subStage === 0 && ferrisProposal.timer >= 2.5) {
          ferrisProposal.subStage = 1;
          bigB.dialogueCloud.showTemporaryLine(tr.proposeBottomBigBShockLine, 4.4);
          voiceTtsSystem.playLine('heartie', getLocale(), tr.proposeBottomBigBShockLine);
        } else if (ferrisProposal.subStage === 1 && ferrisProposal.timer >= 5.2) {
          ferrisProposal.subStage = 2;
          detachNpcFromFerrisWheel(chunchun, true);
          chunchun.dialogueCloud.showTemporaryLine(tr.proposeBottomChunChunLeaveLine, 3.6);
          voiceTtsSystem.playLine('willow', getLocale(), tr.proposeBottomChunChunLeaveLine);
          chunchun.pauseTimer = 1.2;
          ferrisProposal.phase = 'idle';
          ferrisProposal.bigB = null;
          ferrisProposal.chunchun = null;
          ferrisProposal.capsuleIndex = -1;
          ferrisProposal.timer = 0;
          ferrisProposal.subStage = 0;
          updateFerrisHudText();
        }
      }
    }
  }

  ferrisToggleBtn.addEventListener('click', toggleFerrisWheel);
  ferrisProposeBtn.addEventListener('click', startFerrisProposal);
  ferrisSpeedBtn.addEventListener('click', cycleFerrisSpeed);
  ferrisBoardOneBtn.addEventListener('click', callOneRabbitToFerrisWheel);
  ferrisBoardPairBtn.addEventListener('click', callPairRabbitsToFerrisWheel);
  ferrisBoardAllBtn.addEventListener('click', callAllRabbitsToFerrisWheel);
  ferrisUnloadBtn.addEventListener('click', unloadAllFerrisRabbits);

  // --- Scenic Rideable Hot Air Balloon Field ("兔兔熱氣球場") ---
  interface BalloonRiderState {
    balloonIndex: number;
    seatIndex: number;
    phase: 'walking' | 'boarding' | 'riding' | 'disembarking';
    rideTimer: number;
    chatterTimer: number;
    lastFlightPhase?: BalloonFlightPhase;
    isAuto: boolean;
    hasLiftedOff?: boolean;
    forceExit?: boolean;
    walkElapsed?: number;
    stuckTimer?: number;
    boardProgress?: number;
    boardStartPos?: THREE.Vector3;
    boardStartYaw?: number;
    disembarkTargetPos?: THREE.Vector3;
    disembarkFaceYaw?: number;
    boardHopSfxPlayed?: boolean;
  }

  const balloonRiders = new Map<RabbitActor, BalloonRiderState>();
  const balloonSeatWorldPos = new THREE.Vector3();
  const balloonSeatWorldQuat = new THREE.Quaternion();
  const balloonSeatEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const balloonAudioTmpPos = new THREE.Vector3();
  const balloonQueueSpotTmp = new THREE.Vector3();
  const balloonChatTargetTmp = new THREE.Vector3();
  const champagnePourTargetTmp = new THREE.Vector3();
  const champagnePourStepOffset = new THREE.Vector3();
  let nearBalloonField = false;
  let balloonHudRefreshTimer = 0;
  let balloonAutoRiderCooldown = 14 + Math.random() * 10;
  let balloonCoupleDisembarkCamTimer = 0;
  let balloonCoupleDisembarkFaceYaw = 0;

  function showBalloonRiderLine(
    actor: RabbitActor,
    line: string,
    duration = 3.4
  ): void {
    if (!line) return;
    actor.dialogueCloud.showTemporaryLine(line, duration);
    if (actor === rabbits[activeIndex]) {
      playerBalloonCloudTimer = Math.max(playerBalloonCloudTimer, duration + 0.2);
    }
  }

  function pickSceneBalloonLine(
    balloon: HotAirBalloon,
    isNightNow: boolean
  ): string {
    const bt = t().balloon;
    const phase = balloon.getPhase();
    if (phase === 'docked') {
      return pickBalloonLine(bt.dockedLines);
    }
    if (phase === 'ascending') {
      return pickBalloonLine(bt.ascendingLines);
    }
    if (phase === 'descending') {
      return pickBalloonLine(bt.descendingLines);
    }
    // High-altitude cruising: match night sky, nearby landmarks, or general cloud/sky lines!
    if (isNightNow && Math.random() < 0.55) {
      return pickBalloonLine(bt.nightCruiseLines);
    }
    balloon.getWorldPosition(balloonAudioTmpPos);
    const bx = balloonAudioTmpPos.x;
    const bz = balloonAudioTmpPos.z;
    const nearFerris =
      Math.hypot(bx - LONDON_EYE_CENTER.x, bz - LONDON_EYE_CENTER.z) < 28;
    const nearVillage = Math.hypot(bx, bz) < 28;
    const nearLakeOrIgloo =
      Math.hypot(bx - BIG_LAKE_CENTER.x, bz - BIG_LAKE_CENTER.z) < 32 ||
      Math.hypot(bx - AURORA_IGLOOS_CENTER.x, bz - AURORA_IGLOOS_CENTER.z) < 26;

    const landmarkPools: string[][] = [];
    if (nearFerris) landmarkPools.push(bt.ferrisViewLines);
    if (nearVillage) landmarkPools.push(bt.villageViewLines);
    if (nearLakeOrIgloo) landmarkPools.push(bt.lakeViewLines);
    if (landmarkPools.length > 0 && Math.random() < 0.65) {
      const chosenPool = landmarkPools[Math.floor(Math.random() * landmarkPools.length)];
      return pickBalloonLine(chosenPool);
    }
    return pickBalloonLine(bt.cruiseLines);
  }

  function pickBalloonLine(lines: string[]): string {
    return lines[Math.floor(Math.random() * lines.length)] ?? '';
  }

  function isPlayerOnHotAirBalloon(): boolean {
    const st = balloonRiders.get(rabbits[activeIndex]);
    return (
      st !== undefined &&
      (st.phase === 'riding' || st.phase === 'boarding' || st.phase === 'disembarking')
    );
  }

  function isBalloonAcceptingBoarders(b: HotAirBalloon): boolean {
    const phase = b.getPhase();
    return b.isBoardable() && (phase === 'docked' || phase === 'descending');
  }

  function findFreeSeatInBalloon(balloonIndex: number): number {
    const b = village.balloonField.balloons[balloonIndex];
    if (!b) return -1;
    const seatCount = b.seats.length;
    const taken = new Array<boolean>(seatCount).fill(false);
    for (const st of balloonRiders.values()) {
      if (st.balloonIndex === balloonIndex && st.seatIndex >= 0 && st.seatIndex < seatCount) {
        taken[st.seatIndex] = true;
      }
    }
    for (let s = 0; s < seatCount; s++) {
      if (!taken[s] && !balloonCouple.isSeatReserved(balloonIndex, s)) return s;
    }
    return -1;
  }

  function findAlternativeBalloonForWalker(
    pos: THREE.Vector3,
    currentBalloonIndex: number
  ): { balloonIndex: number; seatIndex: number } | null {
    const balloons = village.balloonField.balloons;
    let bestBoardableIdx = -1;
    let bestBoardableSeat = -1;
    let bestBoardableScore = Infinity;

    for (let i = 0; i < balloons.length; i++) {
      if (i === currentBalloonIndex) continue;
      const b = balloons[i];
      if (!isBalloonAcceptingBoarders(b)) continue;
      const seat = findFreeSeatInBalloon(i);
      if (seat < 0) continue;
      const distSq = pos.distanceToSquared(b.boardingSpot);
      // Prefer already-docked balloons over ones still descending, then nearest pad
      const score = (b.getPhase() === 'docked' ? 0 : 10000) + distSq;
      if (score < bestBoardableScore) {
        bestBoardableScore = score;
        bestBoardableIdx = i;
        bestBoardableSeat = seat;
      }
    }
    if (bestBoardableIdx >= 0 && bestBoardableSeat >= 0) {
      return { balloonIndex: bestBoardableIdx, seatIndex: bestBoardableSeat };
    }

    // If the current balloon flew away (ascending/cruising), prefer another balloon that is already descending
    const currentB = balloons[currentBalloonIndex];
    if (currentB) {
      const curPhase = currentB.getPhase();
      if (curPhase === 'ascending' || curPhase === 'cruising') {
        let bestDescIdx = -1;
        let bestDescSeat = -1;
        let bestDescAlt = Infinity;
        for (let i = 0; i < balloons.length; i++) {
          if (i === currentBalloonIndex) continue;
          const b = balloons[i];
          if (b.getPhase() !== 'descending') continue;
          const seat = findFreeSeatInBalloon(i);
          if (seat < 0) continue;
          const alt = b.getAltitude();
          if (alt < bestDescAlt) {
            bestDescAlt = alt;
            bestDescIdx = i;
            bestDescSeat = seat;
          }
        }
        if (bestDescIdx >= 0 && bestDescSeat >= 0) {
          return { balloonIndex: bestDescIdx, seatIndex: bestDescSeat };
        }
      }
    }

    return null;
  }

  function computeBalloonQueueSpot(
    balloonIndex: number,
    queueRank: number,
    out: THREE.Vector3
  ): THREE.Vector3 {
    const b = village.balloonField.balloons[balloonIndex];
    const padX = b.padWorldPos.x;
    const padZ = b.padWorldPos.z;
    const baseDx = b.boardingSpot.x - padX;
    const baseDz = b.boardingSpot.z - padZ;
    const baseRadius = Math.hypot(baseDx, baseDz) || 4.15;
    const baseAngle = Math.atan2(baseDz, baseDx);

    // Arrange up to 5 queuing rabbits along a neat spaced arc outside the launch pad ring (~1.44m apart)
    const row = Math.floor(queueRank / 5);
    const col = queueRank % 5;
    const angleOffset =
      col === 0 ? 0 : (col % 2 === 1 ? 1 : -1) * Math.ceil(col / 2) * 0.34;
    const radius = Math.max(baseRadius, 4.25) + row * 1.35;
    const angle = baseAngle + angleOffset;

    out.set(padX + Math.cos(angle) * radius, b.boardingSpot.y, padZ + Math.sin(angle) * radius);
    resolveBalloonPadExclusion(out, 0.48);
    out.y = Math.max(
      getTerrainHeight(out.x, out.z),
      getBalloonFieldFloorHeight(out.x, out.z)
    );
    return out;
  }

  function getTotalBalloonSeats(): number {
    let total = 0;
    for (const b of village.balloonField.balloons) {
      total += b.seats.length;
    }
    return total;
  }

  function syncBalloonOccupancies(): void {
    const activeActor = rabbits[activeIndex];
    for (let i = 0; i < village.balloonField.balloons.length; i++) {
      let count = 0;
      let hasPlayer = false;
      let hasPendingBoarders = false;
      for (const [actor, st] of balloonRiders.entries()) {
        if (st.balloonIndex !== i) continue;
        if (st.phase === 'riding' || st.phase === 'boarding') {
          count++;
          if (actor === activeActor) hasPlayer = true;
        } else if (st.phase === 'walking') {
          hasPendingBoarders = true;
        }
      }
      count += balloonCouple.getRiderCountOnBalloon(i);
      village.balloonField.balloons[i].setOccupancy(count, hasPlayer, hasPendingBoarders);
    }
  }

  function detachNpcFromHotAirBalloon(actor: RabbitActor, placeOnExit = false): void {
    const st = balloonRiders.get(actor);
    const hadState = balloonRiders.delete(actor);
    if (hadState || actor.isOnHotAirBalloon) {
      actor.isOnHotAirBalloon = false;
      actor.doll.root.rotation.x = 0;
      actor.doll.root.rotation.z = 0;
      if (placeOnExit && st) {
        const b = village.balloonField.balloons[st.balloonIndex];
        if (b) {
          actor.doll.root.position.copy(b.exitSpot);
          actor.doll.root.rotation.set(0, Math.PI, 0);
          actor.velocity.set(0, 0, 0);
          actor.verticalVelocity = 0;
          actor.isGrounded = true;
        }
      }
      syncBalloonOccupancies();
    }
  }

  function syncBalloonAutoCamUi(): void {
    const isEn = getLocale() === 'en';
    appEl.classList.toggle('balloon-auto-cam', balloonCinemaCamEnabled);
    balloonAutoExitBtn.classList.toggle('hidden', !balloonCinemaCamEnabled);
    const label = isEn ? 'Press L to Exit Auto View' : '按 L 脫出自動視角模式';
    balloonAutoExitBtn.textContent = label;
    balloonAutoExitBtn.setAttribute('aria-label', label);
  }

  function updateBalloonHudText(): void {
    const tr = t().balloon;
    const activeActor = rabbits[activeIndex];
    const playerState = balloonRiders.get(activeActor);
    const playerRiding =
      playerState !== undefined &&
      (playerState.phase === 'riding' ||
        playerState.phase === 'boarding' ||
        playerState.phase === 'disembarking');

    const nearestBoardable = village.balloonField.findNearestBoardableBalloon(
      activeActor.doll.root.position,
      (idx) => findFreeSeatInBalloon(idx) >= 0
    );

    if (playerRiding) {
      balloonToggleBtn.textContent = tr.exitPrompt;
      balloonToggleBtn.disabled = false;
    } else if (nearestBoardable >= 0) {
      balloonToggleBtn.textContent = tr.enterPrompt;
      balloonToggleBtn.disabled = false;
    } else {
      balloonToggleBtn.textContent = tr.waitPadPrompt;
      balloonToggleBtn.disabled = false;
    }

    const activeBalloon = playerRiding && playerState
      ? village.balloonField.balloons[playerState.balloonIndex]
      : village.balloonField.balloons[
          village.balloonField.findNearestBalloon(activeActor.doll.root.position)
        ];

    if (activeBalloon) {
      const phase = activeBalloon.getPhase();
      balloonFlightBtn.textContent =
        phase === 'docked' || phase === 'descending' ? tr.ascendBtn : tr.descendBtn;
    } else {
      balloonFlightBtn.textContent = tr.ascendBtn;
    }

    let npcCount = 0;
    for (const actor of balloonRiders.keys()) {
      if (actor !== activeActor) npcCount++;
    }
    const maxTotalSeats = getTotalBalloonSeats();
    const totalOccupied = balloonRiders.size;
    if (totalOccupied >= maxTotalSeats) {
      balloonBoardAllBtn.textContent = tr.allAboardBtn;
      balloonBoardAllBtn.disabled = true;
    } else {
      balloonBoardAllBtn.textContent =
        npcCount > 0 ? `${tr.boardAllBtn} (${totalOccupied}/${maxTotalSeats})` : tr.boardAllBtn;
      balloonBoardAllBtn.disabled = false;
    }

    const anyAirborne = village.balloonField.balloons.some((b) => b.getAltitude() > 0.5);
    balloonUnloadBtn.textContent = tr.recallAllBtn;
    balloonUnloadBtn.classList.toggle('hidden', !(npcCount > 0 || anyAirborne));

    const ridingWithCoupleNow =
      playerRiding &&
      playerState !== undefined &&
      balloonCouple.getRidingBalloonIndex() >= 0 &&
      balloonCouple.getRidingBalloonIndex() === playerState.balloonIndex;
    if (!ridingWithCoupleNow) {
      if (balloonCinemaCamEnabled) {
        balloonCinemaCamEnabled = false;
      }
      balloonCinemaEndedAfterPhoto = false;
    }
    const canUseBalloonCinema = ridingWithCoupleNow && !balloonCinemaEndedAfterPhoto;
    balloonCinemaBtn.classList.toggle('hidden', !canUseBalloonCinema);
    if (canUseBalloonCinema) {
      const isEn = getLocale() === 'en';
      balloonCinemaBtn.textContent = balloonCinemaCamEnabled
        ? isEn
          ? 'Auto Cam: ON (L) 🎬'
          : '自動鏡頭：開 (L) 🎬'
        : isEn
          ? 'Auto Cam: OFF (L) 🎬'
          : '自動鏡頭：關 (L) 🎬';
    }
    syncBalloonAutoCamUi();

    if (playerRiding && activeBalloon) {
      const h = Math.round(activeBalloon.getAltitude());
      const phase = activeBalloon.getPhase();
      const phaseLabel =
        phase === 'ascending'
          ? tr.phaseAscending
          : phase === 'cruising'
            ? tr.phaseCruising
            : phase === 'descending'
              ? tr.phaseDescending
              : tr.phaseDocked;
      const bName = getLocale() === 'en' ? activeBalloon.nameEn : activeBalloon.nameZh;
      balloonStatusEl.textContent = `${bName} · ${tr.heightLabel} ${h}m · ${phaseLabel}`;
    } else {
      balloonStatusEl.textContent = tr.fieldHint;
    }
  }

  function enterHotAirBalloonAsPlayer(): void {
    const actor = rabbits[activeIndex];
    if (
      isPlayerOnHotAirBalloon() ||
      isPlayerOnFerrisWheel() ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isRoasting ||
      isFishing ||
      playerSpinnerSeatIndex >= 0 ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerPlazaBenchSeatIndex >= 0
    ) {
      return;
    }

    let bIdx = village.balloonField.findNearestBoardableBalloon(
      actor.doll.root.position,
      (idx) => findFreeSeatInBalloon(idx) >= 0
    );
    if (bIdx < 0) {
      // No docked balloon with free seat right now — recall the nearest balloon so it lands promptly!
      const nearestIdx = village.balloonField.findNearestBalloon(actor.doll.root.position);
      village.balloonField.balloons[nearestIdx]?.requestDescend();
      actor.dialogueCloud.showTemporaryLine(t().balloon.waitPadPrompt, 2.5);
      updateBalloonHudText();
      return;
    }

    const seatIdx = findFreeSeatInBalloon(bIdx);
    if (seatIdx < 0) return;

    cancelRabbitSnackEat(actor);
    cancelRabbitWalkTreat(actor);
    inventory.unequipSlot(actor.doll.config.id, 'hand');
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.flyTimer = 0;
    actor.isOnHotAirBalloon = true;
    balloonRiders.set(actor, {
      balloonIndex: bIdx,
      seatIndex: seatIdx,
      phase: 'boarding',
      rideTimer: 0,
      chatterTimer: 7 + Math.random() * 5,
      isAuto: false,
      boardProgress: 0,
      boardStartPos: actor.doll.root.position.clone(),
      boardStartYaw: actor.doll.root.rotation.y,
      boardHopSfxPlayed: false,
    });
    syncBalloonOccupancies();
    showBalloonRiderLine(actor, pickBalloonLine(t().balloon.boardLines), 3.0);
    updateBalloonHudText();
  }

  function exitHotAirBalloonAsPlayer(customLanding?: {
    pos: THREE.Vector3;
    faceYaw: number;
    frameCouple?: boolean;
  }): void {
    const actor = rabbits[activeIndex];
    const st = balloonRiders.get(actor);
    if (!st || (st.phase !== 'riding' && st.phase !== 'boarding')) return;
    const b = village.balloonField.balloons[st.balloonIndex];
    const alt = b ? b.getAltitude() : 0;

    if (b && alt <= 1.6) {
      // Cute bouncy bunny hop-out over the wicker basket rim onto the balloon field!
      st.phase = 'disembarking';
      st.boardProgress = 0;
      st.boardStartPos = actor.doll.root.position.clone();
      st.boardStartYaw = actor.doll.root.rotation.y;
      st.disembarkTargetPos = customLanding ? customLanding.pos.clone() : b.exitSpot.clone();
      st.disembarkFaceYaw = customLanding?.faceYaw;
      st.boardHopSfxPlayed = false;
      actor.velocity.set(0, 0, 0);
      actor.knockVelocity.set(0, 0, 0);
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
      if (balloonCinemaCamEnabled) {
        balloonCinemaCamEnabled = false;
      }
      if (customLanding?.frameCouple) {
        balloonCoupleDisembarkFaceYaw = customLanding.faceYaw;
        balloonCoupleDisembarkCamTimer = 4.6;
        followCamera.clearFreeLook();
      }
      syncBalloonOccupancies();
      showBalloonRiderLine(actor, pickBalloonLine(t().balloon.exitLines), 2.8);
      updateBalloonHudText();
      return;
    }

    balloonRiders.delete(actor);
    actor.isOnHotAirBalloon = false;
    if (balloonCinemaCamEnabled) {
      balloonCinemaCamEnabled = false;
    }
    syncBalloonOccupancies();

    // Joyful mid-air sky leap out of the basket!
    const leapVx = -3.8;
    const leapVz = -3.6;
    actor.doll.root.rotation.set(0, Math.atan2(leapVx, leapVz), 0);
    actor.velocity.set(0, 0, 0);
    actor.knockVelocity.set(leapVx, 0, leapVz);
    actor.verticalVelocity = 6.8;
    actor.isGrounded = false;
    actor.flyTimer = 0;
    showBalloonRiderLine(actor, pickBalloonLine(t().balloon.exitLines), 2.8);
    updateBalloonHudText();
  }

  function toggleHotAirBalloon(): void {
    if (isPlayerOnHotAirBalloon()) {
      exitHotAirBalloonAsPlayer();
    } else if (nearBalloonField) {
      enterHotAirBalloonAsPlayer();
    }
  }

  function toggleBalloonFlight(): void {
    if (!isPlayerOnHotAirBalloon() && !nearBalloonField) return;
    const activeActor = rabbits[activeIndex];
    const st = balloonRiders.get(activeActor);
    const targetBalloon =
      st && st.phase === 'riding'
        ? village.balloonField.balloons[st.balloonIndex]
        : village.balloonField.balloons[
            village.balloonField.findNearestBalloon(activeActor.doll.root.position)
          ];
    if (!targetBalloon) return;
    const newPhase = targetBalloon.toggleFlight();
    if (newPhase === 'ascending') {
      showBalloonRiderLine(activeActor, pickBalloonLine(t().balloon.launchLines), 3.0);
    } else if (newPhase === 'descending') {
      showBalloonRiderLine(activeActor, pickBalloonLine(t().balloon.descendingLines), 3.0);
    }
    updateBalloonHudText();
  }

  function callRabbitsToBalloons(): void {
    if (!isPlayerOnHotAirBalloon() && !nearBalloonField) return;
    const activeActor = rabbits[activeIndex];
    const maxTotalSeats = getTotalBalloonSeats();
    const freeSlots = maxTotalSeats - balloonRiders.size;
    if (freeSlots <= 0) {
      updateBalloonHudText();
      return;
    }

    const candidates = rabbits
      .filter(
        (r) =>
          r !== activeActor &&
          !balloonRiders.has(r) &&
          !ferrisRiders.has(r) &&
          !r.isOnOutdoorRide &&
          !r.staysAtHome &&
          !r.isOnBus &&
          !r.isNpcDriving &&
          !r.isNpcBiking &&
          r.indoorRoom === null &&
          !r.inRingMatch &&
          !r.isInStallEvent &&
          !r.isInCatwalkEvent &&
          !r.isInFounderPatrolEvent &&
          !r.isInDojoRaidEvent &&
          r.vehicleTransition === null &&
          r.knockedDownTimer <= 0
      )
      .sort(
        (a, b) =>
          a.doll.root.position.distanceToSquared(village.balloonField.center) -
          b.doll.root.position.distanceToSquared(village.balloonField.center)
      )
      .slice(0, freeSlots);

    // Prioritize the player's current balloon (if boardable), then already-boardable balloons, then descending, then airborne ones
    const playerSt = balloonRiders.get(activeActor);
    const balloonOrder: number[] = [];
    if (playerSt && playerSt.phase === 'riding') {
      const playerBalloon = village.balloonField.balloons[playerSt.balloonIndex];
      if (playerBalloon && isBalloonAcceptingBoarders(playerBalloon)) {
        balloonOrder.push(playerSt.balloonIndex);
      }
    }
    for (let bi = 0; bi < village.balloonField.balloons.length; bi++) {
      if (
        !balloonOrder.includes(bi) &&
        isBalloonAcceptingBoarders(village.balloonField.balloons[bi])
      ) {
        balloonOrder.push(bi);
      }
    }
    if (playerSt && playerSt.phase === 'riding' && !balloonOrder.includes(playerSt.balloonIndex)) {
      balloonOrder.push(playerSt.balloonIndex);
    }
    for (let bi = 0; bi < village.balloonField.balloons.length; bi++) {
      if (
        !balloonOrder.includes(bi) &&
        village.balloonField.balloons[bi].getPhase() === 'descending'
      ) {
        balloonOrder.push(bi);
      }
    }
    for (let bi = 0; bi < village.balloonField.balloons.length; bi++) {
      if (!balloonOrder.includes(bi)) balloonOrder.push(bi);
    }

    for (const actor of candidates) {
      let assignedBalloon = -1;
      let assignedSeat = -1;
      for (const bi of balloonOrder) {
        const s = findFreeSeatInBalloon(bi);
        if (s >= 0) {
          assignedBalloon = bi;
          assignedSeat = s;
          break;
        }
      }
      if (assignedBalloon < 0 || assignedSeat < 0) break;

      if (balloonFireworks.isActiveFor(actor)) {
        balloonFireworks.cancel(actor);
      }
      if (boatReturn.isActiveFor(actor)) {
        boatReturn.cancel(actor);
      }
      if (lampRepair.isActiveFor(actor)) {
        lampRepair.cancel(actor);
      }
      if (bbqReplace.isActiveFor(actor)) {
        bbqReplace.cancel(actor);
      }
      indoorOccupancy.abortDoorWalk(actor, 16);
      cancelRabbitHomeRoutine(actor);
      detachNpcForPhoto(actor);
      cancelNpcBbq(actor);
      cancelNpcPark(actor);
      cancelNpcPlazaBench(actor);
      cancelNpcPond(actor);
      cancelNpcMulledWine(actor);
      cancelNpcClothingStall(actor);
      if (actor.interactionMode !== 'none' || actor.inRingMatch) {
        clearInteraction(actor, false);
      }
      actor.chapelDutyActive = false;
      actor.flyTimer = 0;
      actor.pauseTimer = 0;
      actor.velocity.set(0, 0, 0);
      actor.verticalVelocity = 0;
      actor.isOnHotAirBalloon = true;

      // Recall that balloon if it's currently up in the air so the bunny can board it!
      village.balloonField.balloons[assignedBalloon].requestDescend();

      balloonRiders.set(actor, {
        balloonIndex: assignedBalloon,
        seatIndex: assignedSeat,
        phase: 'walking',
        rideTimer: 26 + Math.random() * 14,
        chatterTimer: 6 + Math.random() * 6,
        isAuto: false,
      });
      actor.dialogueCloud.showTemporaryLine(pickBalloonLine(t().balloon.callLines), 3.0);
    }
    syncBalloonOccupancies();
    updateBalloonHudText();
  }

  function recallAndUnloadBalloons(): void {
    village.balloonField.recallAllBalloons();
    const activeActor = rabbits[activeIndex];
    for (const [actor, st] of Array.from(balloonRiders.entries())) {
      if (actor === activeActor) continue;
      if (st.phase === 'walking') {
        detachNpcFromHotAirBalloon(actor, false);
      } else {
        st.rideTimer = 0;
        st.forceExit = true;
      }
    }
    updateBalloonHudText();
  }

  function updateHotAirBalloonRiders(dt: number, elapsed: number): void {
    const activeActor = rabbits[activeIndex];

    // Self-heal any rabbit left with isOnHotAirBalloon=true but no active balloonRiders entry
    for (const r of rabbits) {
      if (r.isOnHotAirBalloon && !balloonRiders.has(r)) {
        r.isOnHotAirBalloon = false;
      }
    }

    // Occasional autonomous NPC visitor group (2-3 buddies together!) taking a scenic balloon ride & chatting
    balloonAutoRiderCooldown -= dt;
    if (balloonAutoRiderCooldown <= 0) {
      balloonAutoRiderCooldown = 16 + Math.random() * 14;
      let autoCount = 0;
      for (const st of balloonRiders.values()) {
        if (st.isAuto) autoCount++;
      }
      const maxAutoRiders = 6;
      if (autoCount < maxAutoRiders) {
        const boardableIdx = village.balloonField.findNearestBoardableBalloon(
          village.balloonField.center,
          (idx) => findFreeSeatInBalloon(idx) >= 0
        );
        if (boardableIdx >= 0) {
          const eligible = rabbits
            .filter(
              (r) =>
                r !== activeActor &&
                !balloonRiders.has(r) &&
                !ferrisRiders.has(r) &&
                !r.isOnOutdoorRide &&
                !r.staysAtHome &&
                r.indoorRoom === null &&
                !r.isWalkingToIndoorDoor &&
                r.homeRoutine === 'out' &&
                !r.chapelDutyActive &&
                !r.talkingToPlayer &&
                !r.giftingWithPlayer &&
                r.giftReactionTimer <= 0 &&
                !r.photoPoseActive &&
                !r.isOnBus &&
                !r.isNpcDriving &&
                !r.isNpcBiking &&
                !r.isRepairingLamp &&
                !r.isReplacingBbqFood &&
                !r.isLaunchingFireworks &&
                !r.isInStallEvent &&
                !r.isInCatwalkEvent &&
                !r.isInFounderPatrolEvent &&
                !r.isInDojoRaidEvent &&
                !r.clothingStallServingPlayer &&
                !r.vehicleTransition &&
                !r.inRingMatch &&
                r.bbqState === 'none' &&
                r.parkState === 'none' &&
                r.pondState === 'none' &&
                r.mulledWineState === 'none' &&
                r.clothingStallState === 'none' &&
                r.plazaBenchState === 'none' &&
                r.interactionMode === 'none' &&
                r.knockedDownTimer <= 0 &&
                r.doll.root.position.distanceToSquared(village.balloonField.center) < 62 * 62
            )
            .sort(
              (a, b) =>
                a.doll.root.position.distanceToSquared(village.balloonField.center) -
                b.doll.root.position.distanceToSquared(village.balloonField.center)
            );
          // Invite 2-3 bunnies together onto the same balloon so they ride & chat with each other!
          const desiredGroupSize = Math.min(
            maxAutoRiders - autoCount,
            eligible.length,
            Math.random() < 0.45 ? 3 : 2
          );
          let assignedAny = false;
          for (let k = 0; k < desiredGroupSize; k++) {
            const seatIdx = findFreeSeatInBalloon(boardableIdx);
            if (seatIdx < 0) break;
            const candidate = eligible[k];
            candidate.pauseTimer = 0;
            candidate.flyTimer = 0;
            candidate.velocity.set(0, 0, 0);
            candidate.verticalVelocity = 0;
            candidate.isOnHotAirBalloon = true;
            balloonRiders.set(candidate, {
              balloonIndex: boardableIdx,
              seatIndex: seatIdx,
              phase: 'walking',
              rideTimer: 22 + Math.random() * 12,
              chatterTimer: 7 + Math.random() * 6,
              isAuto: true,
              walkElapsed: 0,
              stuckTimer: 0,
            });
            assignedAny = true;
          }
          if (assignedAny) {
            syncBalloonOccupancies();
          }
        }
      }
    }

    // First pass: if a walking/queuing rabbit's assigned balloon flew away (or isn't boardable),
    // smoothly redirect it to another boardable (or descending) balloon with a free seat!
    for (const [actor, st] of Array.from(balloonRiders.entries())) {
      if (actor === activeActor || st.phase !== 'walking') continue;
      const b = village.balloonField.balloons[st.balloonIndex];
      if (!b) {
        detachNpcFromHotAirBalloon(actor, false);
        continue;
      }
      if (!isBalloonAcceptingBoarders(b)) {
        const alt = findAlternativeBalloonForWalker(actor.doll.root.position, st.balloonIndex);
        if (alt) {
          st.balloonIndex = alt.balloonIndex;
          st.seatIndex = alt.seatIndex;
          st.walkElapsed = 0;
          st.stuckTimer = 0;
          syncBalloonOccupancies();
        }
      }
    }

    // Build deterministic per-balloon queue ranks (sorted by seatIndex) so queuing rabbits never stack
    const queueRankByActor = new Map<RabbitActor, number>();
    const walkersByBalloon = new Map<number, Array<{ actor: RabbitActor; seatIndex: number }>>();
    for (const [actor, st] of balloonRiders.entries()) {
      if (actor === activeActor || st.phase !== 'walking') continue;
      let list = walkersByBalloon.get(st.balloonIndex);
      if (!list) {
        list = [];
        walkersByBalloon.set(st.balloonIndex, list);
      }
      list.push({ actor, seatIndex: st.seatIndex });
    }
    for (const list of walkersByBalloon.values()) {
      list.sort((a, b) => a.seatIndex - b.seatIndex);
      for (let idx = 0; idx < list.length; idx++) {
        queueRankByActor.set(list[idx].actor, idx);
      }
    }

    const activeWalkers: RabbitActor[] = [];

    for (const [actor, st] of Array.from(balloonRiders.entries())) {
      if (actor === activeActor) continue;
      const b = village.balloonField.balloons[st.balloonIndex];
      if (!b) {
        detachNpcFromHotAirBalloon(actor, false);
        continue;
      }

      if (st.phase === 'walking') {
        const pos = actor.doll.root.position;
        const queueRank = queueRankByActor.get(actor) ?? 0;
        const queueSpot = computeBalloonQueueSpot(st.balloonIndex, queueRank, balloonQueueSpotTmp);
        const dist = Math.hypot(pos.x - queueSpot.x, pos.z - queueSpot.z);
        const canBoardNow = isBalloonAcceptingBoarders(b);

        if (canBoardNow && dist <= 0.85) {
          inventory.unequipSlot(actor.doll.config.id, 'hand');
          st.phase = 'boarding';
          st.boardProgress = 0;
          st.boardStartPos = pos.clone();
          st.boardStartYaw = actor.doll.root.rotation.y;
          st.boardHopSfxPlayed = false;
          actor.velocity.set(0, 0, 0);
          actor.verticalVelocity = 0;
          actor.isGrounded = true;
          syncBalloonOccupancies();
          actor.dialogueCloud.showTemporaryLine(pickBalloonLine(t().balloon.boardLines), 2.8);
          updateBalloonHudText();
        } else if (dist > 0.45) {
          const walkSpeed = stepRabbitTowardTarget(
            actor,
            queueSpot.x,
            queueSpot.z,
            5.0,
            dt,
            7.0,
            village.colliders
          );
          const floorY = Math.max(
            getTerrainHeight(pos.x, pos.z),
            getLondonEyeFloorHeight(pos.x, pos.z),
            getBalloonFieldFloorHeight(pos.x, pos.z)
          );
          pos.y += (floorY - pos.y) * (1 - Math.exp(-14 * dt));
          actor.verticalVelocity = 0;
          actor.isGrounded = true;

          st.walkElapsed = (st.walkElapsed ?? 0) + dt;
          if (walkSpeed < 0.35) {
            st.stuckTimer = (st.stuckTimer ?? 0) + dt;
          } else {
            st.stuckTimer = Math.max(0, (st.stuckTimer ?? 0) - dt * 1.5);
          }

          if ((st.stuckTimer ?? 0) > 4.5 || (st.walkElapsed ?? 0) > 30) {
            if (st.isAuto) {
              detachNpcFromHotAirBalloon(actor, false);
              actor.pauseTimer = 0.8 + Math.random() * 1.2;
              continue;
            } else {
              pos.set(queueSpot.x, queueSpot.y, queueSpot.z);
              st.stuckTimer = 0;
              st.walkElapsed = 0;
            }
          }

          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: walkSpeed,
            maxSpeed: 5.0,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
          });
          activeWalkers.push(actor);
        } else {
          // Wait politely at their own spaced queue spot facing the balloon pad
          const faceYaw = Math.atan2(b.padWorldPos.x - pos.x, b.padWorldPos.z - pos.z);
          let dyaw = faceYaw - actor.doll.root.rotation.y;
          while (dyaw > Math.PI) dyaw -= Math.PI * 2;
          while (dyaw < -Math.PI) dyaw += Math.PI * 2;
          actor.doll.root.rotation.y += dyaw * Math.min(1, dt * 8);

          const floorY = Math.max(
            getTerrainHeight(pos.x, pos.z),
            getLondonEyeFloorHeight(pos.x, pos.z),
            getBalloonFieldFloorHeight(pos.x, pos.z)
          );
          pos.y += (floorY - pos.y) * (1 - Math.exp(-14 * dt));
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
          });
          activeWalkers.push(actor);
        }
      } else if (st.phase === 'riding') {
        // Riding inside the basket — enjoy the full Ring Road loop and do a cute hop-out once back at the field!
        if (b.getAltitude() > 5.0 || b.getPhase() === 'cruising') {
          st.hasLiftedOff = true;
        }
        if ((st.hasLiftedOff || st.forceExit) && b.isBoardable() && b.getPhase() === 'docked') {
          const spreadAng = (st.seatIndex - 2) * 0.45;
          const targetPos = b.exitSpot.clone();
          targetPos.x += Math.sin(spreadAng) * 0.55;
          targetPos.z += Math.cos(spreadAng) * 0.35;
          targetPos.y = Math.max(
            getTerrainHeight(targetPos.x, targetPos.z),
            getBalloonFieldFloorHeight(targetPos.x, targetPos.z)
          );
          st.phase = 'disembarking';
          st.boardProgress = 0;
          st.boardStartPos = actor.doll.root.position.clone();
          st.boardStartYaw = actor.doll.root.rotation.y;
          st.disembarkTargetPos = targetPos;
          st.boardHopSfxPlayed = false;
          actor.dialogueCloud.showTemporaryLine(pickBalloonLine(t().balloon.exitLines), 2.6);
          updateBalloonHudText();
        }
      }
    }

    // Gentle pairwise separation among walking/queuing balloon riders so they never overlap en route or in line
    const MIN_QUEUE_SEP = 1.05;
    for (let i = 0; i < activeWalkers.length; i++) {
      const aPos = activeWalkers[i].doll.root.position;
      for (let j = i + 1; j < activeWalkers.length; j++) {
        const bPos = activeWalkers[j].doll.root.position;
        const dx = bPos.x - aPos.x;
        const dz = bPos.z - aPos.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < MIN_QUEUE_SEP * MIN_QUEUE_SEP) {
          let nx: number;
          let nz: number;
          let push: number;
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            nx = dx / dist;
            nz = dz / dist;
            push = (MIN_QUEUE_SEP - dist) * 0.5;
          } else {
            const ang = (i * 1.7 + j * 2.3) % (Math.PI * 2);
            nx = Math.cos(ang);
            nz = Math.sin(ang);
            push = MIN_QUEUE_SEP * 0.5;
          }
          aPos.x -= nx * push;
          aPos.z -= nz * push;
          bPos.x += nx * push;
          bPos.z += nz * push;
          resolveBalloonPadExclusion(aPos, 0.45);
          resolveBalloonPadExclusion(bPos, 0.45);
        }
      }
    }
  }

  function syncBalloonRidersToBaskets(dt: number, elapsed: number): void {
    const couplePhase = balloonCouple.getPhase();
    const coupleRiding =
      couplePhase === 'riding' ||
      couplePhase === 'boardingBalloon' ||
      couplePhase === 'disembarkingBalloon';
    balloonCouple.setBasketWarmGlow(coupleRiding ? skyAtmosphere.state.lampFactor : 0);
    if (balloonRiders.size === 0 && !coupleRiding) return;
    const cloudBlownBalloons = village.getCloudBlownBalloonIndices();
    const activeBalloonActor = rabbits[activeIndex];
    if (
      couplePhase === 'riding' &&
      cloudBlownBalloons.has(balloonCouple.getRidingBalloonIndex()) &&
      balloonCouplePhoto.stage === 'idle' &&
      balloonCinemaFerrisTarget === null &&
      balloonFireworks.getPhase() === 'idle' &&
      !balloonFireworks.isFireworksVisible()
    ) {
      balloonCouple.reactToCloudBlown();
    }
    village.balloonField.updateMatrixWorld();
    if (coupleRiding) {
      const couplePhotoTarget =
        balloonCouplePhoto.stage !== 'idle' &&
        balloonCouplePhoto.actor &&
        balloonCouple.getRidingBalloonIndex() === balloonCouplePhoto.balloonIndex
          ? balloonCouplePhoto.actor.doll.root.position
          : undefined;
      balloonCouple.syncToBalloonBasket(couplePhotoTarget);
    }
    if (balloonRiders.size === 0) return;

    const activeActor = rabbits[activeIndex];
    for (const [actor, st] of Array.from(balloonRiders.entries())) {
      if (st.phase === 'walking') continue;
      const b = village.balloonField.balloons[st.balloonIndex];
      if (!b) continue;
      const seat = b.seats[st.seatIndex];
      seat.getWorldPosition(balloonSeatWorldPos);
      seat.getWorldQuaternion(balloonSeatWorldQuat);
      balloonSeatEuler.setFromQuaternion(balloonSeatWorldQuat, 'YXZ');

      if (st.phase === 'disembarking') {
        // Cute 3-beat bunny hop-out over the wicker basket rim onto the balloon field!
        const startPos = st.boardStartPos ?? balloonSeatWorldPos;
        const startYaw = st.boardStartYaw ?? actor.doll.root.rotation.y;
        const endPos = st.disembarkTargetPos ?? b.exitSpot;
        const horizDist = Math.hypot(endPos.x - startPos.x, endPos.z - startPos.z);
        const hopDuration = horizDist > 2.8 ? 1.0 : 0.9;
        const nextP = Math.min(1, (st.boardProgress ?? 0) + dt / hopDuration);
        st.boardProgress = nextP;

        const toEndYaw = Math.atan2(endPos.x - startPos.x, endPos.z - startPos.z);
        const finalYaw = st.disembarkFaceYaw ?? toEndYaw;
        let diffYaw = toEndYaw - startYaw;
        while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
        while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;

        if (nextP < 0.2) {
          const u = nextP / 0.2;
          const dip = Math.sin(u * Math.PI);
          actor.doll.root.position.set(startPos.x, startPos.y - dip * 0.06, startPos.z);
          actor.doll.root.rotation.set(
            dip * 0.2,
            startYaw + diffYaw * u,
            Math.sin(u * Math.PI * 2) * 0.12
          );
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: -dip * 1.2,
            isGrounded: true,
            justLanded: false,
            waving: false,
            expression: 'happy',
          });
        } else if (nextP < 0.8) {
          if (!st.boardHopSfxPlayed) {
            st.boardHopSfxPlayed = true;
            if (actor === activeActor) {
              sfxSystem.playHop();
            }
          }
          const u = (nextP - 0.2) / 0.6;
          const s = u * u * (3 - 2 * u);
          const x = THREE.MathUtils.lerp(startPos.x, endPos.x, s);
          const z = THREE.MathUtils.lerp(startPos.z, endPos.z, s);
          const baseY = THREE.MathUtils.lerp(startPos.y, endPos.y, s);
          const arcPeak = THREE.MathUtils.clamp(1.3 + horizDist * 0.15, 1.6, 2.25);
          const arcY = Math.sin(u * Math.PI) * arcPeak;
          actor.doll.root.position.set(x, baseY + arcY, z);

          const spinYaw = toEndYaw + u * Math.PI * 2;
          const rotX = Math.sin(u * Math.PI) * 0.24;
          const rotZ = Math.sin(u * Math.PI * 2) * 0.16;
          actor.doll.root.rotation.set(rotX, spinYaw, rotZ);

          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: 2.2,
            maxSpeed: 4.5,
            verticalVelocity: (0.5 - u) * 7.6,
            isGrounded: false,
            justLanded: false,
            waving: true,
            expression: 'happy',
          });
        } else {
          const u = (nextP - 0.8) / 0.2;
          const bounceY = Math.sin(u * Math.PI) * 0.22;
          let landDiff = finalYaw - toEndYaw;
          while (landDiff > Math.PI) landDiff -= Math.PI * 2;
          while (landDiff < -Math.PI) landDiff += Math.PI * 2;
          actor.doll.root.position.set(endPos.x, endPos.y + bounceY, endPos.z);
          actor.doll.root.rotation.set(
            Math.sin(u * Math.PI) * 0.1,
            toEndYaw + landDiff * u,
            Math.sin(u * Math.PI * 2) * 0.08
          );
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: (0.5 - u) * 2.0,
            isGrounded: true,
            justLanded: u < 0.28,
            waving: true,
            expression: 'happy',
          });
        }

        actor.velocity.set(0, 0, 0);
        actor.verticalVelocity = 0;
        actor.isGrounded = nextP < 0.2 || nextP >= 0.8;

        if (nextP >= 1) {
          balloonRiders.delete(actor);
          actor.isOnHotAirBalloon = false;
          actor.doll.root.position.copy(endPos);
          actor.doll.root.rotation.set(0, finalYaw, 0);
          actor.velocity.set(0, 0, 0);
          actor.verticalVelocity = 0;
          actor.isGrounded = true;
          syncBalloonOccupancies();
          updateBalloonHudText();
        }
        continue;
      }

      if (st.phase === 'boarding') {
        // Cute 3-beat bunny hop-in over the wicker basket rim:
        // 1) Excited crouch + ear/body wiggle anticipation
        // 2) High bouncy parabolic arc clearing the 1.2m basket rim with joyful 360° twirl & paw-wave
        // 3) Cushiony plop landing + happy mini-bounce inside the basket!
        const startPos = st.boardStartPos ?? actor.doll.root.position;
        const startYaw = st.boardStartYaw ?? actor.doll.root.rotation.y;
        const horizDist = Math.hypot(
          balloonSeatWorldPos.x - startPos.x,
          balloonSeatWorldPos.z - startPos.z
        );
        const hopDuration = horizDist > 2.8 ? 1.04 : 0.92;
        const nextP = Math.min(1, (st.boardProgress ?? 0) + dt / hopDuration);
        st.boardProgress = nextP;

        const toSeatYaw = Math.atan2(
          balloonSeatWorldPos.x - startPos.x,
          balloonSeatWorldPos.z - startPos.z
        );
        let diffYaw = toSeatYaw - startYaw;
        while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
        while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;

        if (nextP < 0.22) {
          const u = nextP / 0.22;
          const dip = Math.sin(u * Math.PI);
          actor.doll.root.position.set(startPos.x, startPos.y - dip * 0.07, startPos.z);
          actor.doll.root.rotation.set(
            dip * 0.22,
            startYaw + diffYaw * u,
            Math.sin(u * Math.PI * 2) * 0.14
          );
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: -dip * 1.4,
            isGrounded: true,
            justLanded: false,
            waving: false,
            expression: 'happy',
          });
        } else if (nextP < 0.8) {
          if (!st.boardHopSfxPlayed) {
            st.boardHopSfxPlayed = true;
            if (actor === activeActor) {
              sfxSystem.playHop();
            }
          }
          const u = (nextP - 0.22) / 0.58;
          const s = u * u * (3 - 2 * u);
          const x = THREE.MathUtils.lerp(startPos.x, balloonSeatWorldPos.x, s);
          const z = THREE.MathUtils.lerp(startPos.z, balloonSeatWorldPos.z, s);
          const baseY = THREE.MathUtils.lerp(startPos.y, balloonSeatWorldPos.y, s);
          const arcPeak = THREE.MathUtils.clamp(1.35 + horizDist * 0.16, 1.65, 2.35);
          const arcY = Math.sin(u * Math.PI) * arcPeak;
          actor.doll.root.position.set(x, baseY + arcY, z);

          // Joyful 360° mid-air twirl blending cleanly into the basket's outward facing yaw!
          const spinYaw = toSeatYaw + u * Math.PI * 2;
          const rotX = Math.sin(u * Math.PI) * 0.26;
          const rotZ = Math.sin(u * Math.PI * 2) * 0.18;
          actor.doll.root.rotation.set(rotX, spinYaw, rotZ);

          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: 2.2,
            maxSpeed: 4.5,
            verticalVelocity: (0.5 - u) * 7.8,
            isGrounded: false,
            justLanded: false,
            waving: true,
            expression: 'happy',
          });
        } else {
          const u = (nextP - 0.8) / 0.2;
          const bounceY = Math.sin(u * Math.PI) * 0.22;
          actor.doll.root.position.set(
            balloonSeatWorldPos.x,
            balloonSeatWorldPos.y + bounceY,
            balloonSeatWorldPos.z
          );
          actor.doll.root.rotation.set(
            Math.sin(u * Math.PI) * 0.1,
            balloonSeatEuler.y,
            Math.sin(u * Math.PI * 2) * 0.09
          );
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: (0.5 - u) * 2.2,
            isGrounded: true,
            justLanded: u < 0.28,
            waving: true,
            expression: 'happy',
          });
        }

        actor.velocity.set(0, 0, 0);
        actor.verticalVelocity = 0;
        actor.isGrounded = nextP < 0.22 || nextP >= 0.8;

        if (nextP >= 1) {
          st.phase = 'riding';
          actor.doll.root.position.copy(balloonSeatWorldPos);
          actor.doll.root.rotation.set(0, balloonSeatEuler.y, 0);
          actor.isGrounded = true;
        }
        continue;
      }

      const waveTarget = nearFerrisBalloonIndices.has(st.balloonIndex)
        ? balloonWaveTargetPos.get(st.balloonIndex)
        : undefined;
      const wavingAtFerris = waveTarget !== undefined;
      const isTakingCouplePhoto =
        balloonCouplePhoto.stage !== 'idle' &&
        balloonCouplePhoto.actor === actor &&
        st.balloonIndex === balloonCouplePhoto.balloonIndex;
      const holdingCoupleCamera =
        isTakingCouplePhoto &&
        (balloonCouplePhoto.stage === 'accepting' ||
          balloonCouplePhoto.stage === 'aiming' ||
          balloonCouplePhoto.stage === 'snapping');
      const playerChampagneMode:
        | 'none'
        | 'shake'
        | 'pop'
        | 'pour'
        | 'pourSelf'
        | 'toast'
        | 'sip' = !isTakingCouplePhoto
        ? 'none'
        : balloonCouplePhoto.stage === 'champagneShake'
          ? 'shake'
          : balloonCouplePhoto.stage === 'champagnePop'
            ? 'pop'
            : balloonCouplePhoto.stage === 'champagnePourLeung' ||
                balloonCouplePhoto.stage === 'champagnePourWang'
              ? 'pour'
              : balloonCouplePhoto.stage === 'champagnePourSelf'
                ? 'pourSelf'
                : balloonCouplePhoto.stage === 'champagneToast'
                  ? balloonCouplePhoto.timer > 1.45
                    ? 'toast'
                    : 'sip'
                  : 'none';

      const chatTurn =
        !isTakingCouplePhoto && !wavingAtFerris
          ? seatedChatter.getActiveConversationTurn(`balloon-${st.balloonIndex}`)
          : null;
      let chattingInBasket = false;

      let faceYaw = waveTarget
        ? Math.atan2(waveTarget.x - balloonSeatWorldPos.x, waveTarget.z - balloonSeatWorldPos.z)
        : balloonSeatEuler.y;
      if (chatTurn) {
        const partner = actor === chatTurn.speaker ? chatTurn.listener : chatTurn.speaker;
        const partnerSt = balloonRiders.get(partner);
        if (partner !== actor && partnerSt && partnerSt.balloonIndex === st.balloonIndex) {
          const partnerSeat = b.seats[partnerSt.seatIndex];
          if (partnerSeat) {
            partnerSeat.getWorldPosition(balloonChatTargetTmp);
            const cdx = balloonChatTargetTmp.x - balloonSeatWorldPos.x;
            const cdz = balloonChatTargetTmp.z - balloonSeatWorldPos.z;
            if (Math.hypot(cdx, cdz) > 0.05) {
              faceYaw = Math.atan2(cdx, cdz);
              chattingInBasket = true;
            }
          }
        }
      }
      let pourTargetForAnim: THREE.Vector3 | undefined;
      let desiredStepX = 0;
      let desiredStepZ = 0;

      if (isTakingCouplePhoto) {
        const coupleMidX =
          (balloonCouple.leung.root.position.x + balloonCouple.wang.root.position.x) * 0.5;
        const coupleMidZ =
          (balloonCouple.leung.root.position.z + balloonCouple.wang.root.position.z) * 0.5;

        if (
          balloonCouplePhoto.stage === 'champagneShake' ||
          balloonCouplePhoto.stage === 'champagnePop'
        ) {
          // Face outward over the hot air balloon basket rim toward the open night sky!
          const outDx = balloonSeatWorldPos.x - coupleMidX;
          const outDz = balloonSeatWorldPos.z - coupleMidZ;
          if (Math.hypot(outDx, outDz) > 0.05) {
            faceYaw = Math.atan2(outDx, outDz);
          }
        } else if (
          balloonCouplePhoto.stage === 'champagnePourLeung' ||
          balloonCouplePhoto.stage === 'champagnePourWang'
        ) {
          const targetDoll =
            balloonCouplePhoto.stage === 'champagnePourLeung'
              ? balloonCouple.leung
              : balloonCouple.wang;
          const hasFluteRim = targetDoll.getChampagneFluteRimWorldPosition(champagnePourTargetTmp);
          const aimX = hasFluteRim ? champagnePourTargetTmp.x : targetDoll.root.position.x;
          const aimZ = hasFluteRim ? champagnePourTargetTmp.z : targetDoll.root.position.z;
          if (hasFluteRim) {
            pourTargetForAnim = champagnePourTargetTmp;
          }
          const toRimX = aimX - balloonSeatWorldPos.x;
          const toRimZ = aimZ - balloonSeatWorldPos.z;
          const rimDist = Math.hypot(toRimX, toRimZ);
          if (rimDist > 0.05) {
            // Step slightly closer inside the basket so the bottle muzzle hovers right above the flute!
            const idealDist = 0.62 * actor.doll.root.scale.x;
            const stepDist = THREE.MathUtils.clamp(rimDist - idealDist, 0, 0.85);
            desiredStepX = (toRimX / rimDist) * stepDist;
            desiredStepZ = (toRimZ / rimDist) * stepDist;
          }
        } else {
          const dx = coupleMidX - balloonSeatWorldPos.x;
          const dz = coupleMidZ - balloonSeatWorldPos.z;
          if (Math.hypot(dx, dz) > 0.05) {
            faceYaw = Math.atan2(dx, dz);
          }
        }
      }

      if (isTakingCouplePhoto) {
        const stepK = 1 - Math.exp(-8 * dt);
        champagnePourStepOffset.x = THREE.MathUtils.lerp(
          champagnePourStepOffset.x,
          desiredStepX,
          stepK
        );
        champagnePourStepOffset.z = THREE.MathUtils.lerp(
          champagnePourStepOffset.z,
          desiredStepZ,
          stepK
        );
        actor.doll.root.position.set(
          balloonSeatWorldPos.x + champagnePourStepOffset.x,
          balloonSeatWorldPos.y,
          balloonSeatWorldPos.z + champagnePourStepOffset.z
        );
        if (
          balloonCouplePhoto.stage === 'champagnePourLeung' ||
          balloonCouplePhoto.stage === 'champagnePourWang'
        ) {
          const targetDoll =
            balloonCouplePhoto.stage === 'champagnePourLeung'
              ? balloonCouple.leung
              : balloonCouple.wang;
          const aimX = pourTargetForAnim ? pourTargetForAnim.x : targetDoll.root.position.x;
          const aimZ = pourTargetForAnim ? pourTargetForAnim.z : targetDoll.root.position.z;
          const dx = aimX - actor.doll.root.position.x;
          const dz = aimZ - actor.doll.root.position.z;
          const horizDist = Math.hypot(dx, dz);
          if (horizDist > 0.05) {
            // Compensate for right-paw lateral offset so the bottle muzzle aligns directly over the flute rim
            const lateralComp = Math.atan2(0.18 * actor.doll.root.scale.x, Math.max(0.4, horizDist));
            faceYaw = Math.atan2(dx, dz) - lateralComp;
          }
        }
      } else {
        actor.doll.root.position.copy(balloonSeatWorldPos);
      }

      actor.doll.root.rotation.x = 0;
      actor.doll.root.rotation.z = 0;
      lerpYaw(actor.doll.root, faceYaw, isTakingCouplePhoto ? 14 : 6.5, dt);
      actor.velocity.set(0, 0, 0);
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        waving: !isTakingCouplePhoto && wavingAtFerris,
        takingPhoto: holdingCoupleCamera,
        champagneMode: playerChampagneMode,
        champagnePourTarget: pourTargetForAnim,
        expression:
          isTakingCouplePhoto || wavingAtFerris || chattingInBasket ? 'happy' : undefined,
      });

      // Keep balloon riders on scene-fitting sky dialogue instead of unrelated ground chatter
      actor.dialogueCloud.deferRandomLine(2.6, true);

      if (wavingAtFerris && !balloonCinemaCamEnabled) {
        const nextWaveAt = balloonWaveCooldowns.get(actor) ?? 0;
        if (elapsed >= nextWaveAt && !actor.dialogueCloud.isVisiblyShowing()) {
          const lines = getLocale() === 'en' ? BALLOON_WAVE_LINES_EN : BALLOON_WAVE_LINES_ZH;
          showBalloonRiderLine(
            actor,
            lines[Math.floor(Math.random() * lines.length)],
            3.2
          );
          balloonWaveCooldowns.set(actor, elapsed + 14 + Math.random() * 6);
        }
      }

      // Funny reaction when this hot air balloon blows & spins a passing cloud aside!
      if (
        cloudBlownBalloons.has(st.balloonIndex) &&
        !isTakingCouplePhoto &&
        !(actor === activeBalloonActor && balloonCinemaCamEnabled)
      ) {
        const nextBlowAt = balloonCloudBlowCooldowns.get(actor) ?? 0;
        if (elapsed >= nextBlowAt && !actor.dialogueCloud.isVisiblyShowing()) {
          showBalloonRiderLine(actor, pickBalloonLine(t().balloon.cloudBlowLines), 3.6);
          balloonCloudBlowCooldowns.set(actor, elapsed + 10.5 + Math.random() * 5.5);
          st.chatterTimer = Math.max(st.chatterTimer, 5.5);
        }
      }

      // Scene-aware flight phase reactions & solo sky chatter (2+ riders in the same basket chat via seatedChatter!)
      const curFlightPhase = b.getPhase();
      const prevFlightPhase = st.lastFlightPhase;
      st.lastFlightPhase = curFlightPhase;
      const inBasketChat = seatedChatter.isInSeatedGroup(actor);
      const suppressBalloonSolo =
        isTakingCouplePhoto ||
        (actor === activeBalloonActor && balloonCinemaCamEnabled) ||
        balloonCouplePhoto.stage !== 'idle';

      if (
        !suppressBalloonSolo &&
        prevFlightPhase !== undefined &&
        prevFlightPhase !== curFlightPhase &&
        (curFlightPhase === 'ascending' || curFlightPhase === 'descending') &&
        !actor.dialogueCloud.isVisiblyShowing()
      ) {
        // Pick one speaker smoothly (seat 0 or solo rider) so companions don't talk over each other on transition
        if (!inBasketChat || st.seatIndex === 0) {
          const line =
            curFlightPhase === 'ascending'
              ? pickBalloonLine(t().balloon.ascendingLines)
              : pickBalloonLine(t().balloon.descendingLines);
          showBalloonRiderLine(actor, line, 3.4);
          st.chatterTimer = 8.5 + Math.random() * 5.5;
        }
      }

      if (!inBasketChat && !suppressBalloonSolo) {
        st.chatterTimer -= dt;
        if (st.chatterTimer <= 0) {
          st.chatterTimer =
            curFlightPhase === 'docked' ? 9 + Math.random() * 6 : 8 + Math.random() * 6;
          if (!actor.dialogueCloud.isVisiblyShowing()) {
            showBalloonRiderLine(
              actor,
              pickSceneBalloonLine(b, activeTimeOfDay === 'night'),
              3.5
            );
          }
        }
      }
    }
  }

  balloonToggleBtn.addEventListener('click', toggleHotAirBalloon);
  function toggleBalloonCinemaCam(): void {
    const activeActor = rabbits[activeIndex];
    const st = balloonRiders.get(activeActor);
    const coupleIdx = balloonCouple.getRidingBalloonIndex();
    const ridingWithCouple =
      st !== undefined && st.phase === 'riding' && coupleIdx >= 0 && coupleIdx === st.balloonIndex;
    if (!ridingWithCouple || balloonCinemaEndedAfterPhoto) {
      balloonCinemaCamEnabled = false;
      updateBalloonHudText();
      return;
    }
    balloonCinemaCamEnabled = !balloonCinemaCamEnabled;
    updateBalloonHudText();
  }

  balloonFlightBtn.addEventListener('click', toggleBalloonFlight);
  balloonBoardAllBtn.addEventListener('click', callRabbitsToBalloons);
  balloonCinemaBtn.addEventListener('click', toggleBalloonCinemaCam);
  balloonAutoExitBtn.addEventListener('click', toggleBalloonCinemaCam);
  balloonUnloadBtn.addEventListener('click', recallAndUnloadBalloons);

  function getAvailableBbqFoods(rabbitId: string): BbqFoodId[] {
    return inventory.getItemCount(rabbitId, 'food_fish_pond') > 0
      ? ['fish', ...STANDARD_BBQ_FOODS]
      : STANDARD_BBQ_FOODS;
  }

  function peekCaughtFishColor(rabbitId: string): string {
    const queue = caughtFishColors.get(rabbitId);
    return queue && queue.length > 0 ? queue[0] : '#ff9a3c';
  }

  function shiftCaughtFishColor(rabbitId: string): string {
    const queue = caughtFishColors.get(rabbitId);
    if (queue && queue.length > 0) {
      return queue.shift() ?? '#ff9a3c';
    }
    return '#ff9a3c';
  }

  function syncSelectedBbqFoodForActive(preferFish = false): void {
    const rabbitId = rabbits[activeIndex].doll.config.id;
    const fishCount = inventory.getItemCount(rabbitId, 'food_fish_pond');
    if (preferFish && fishCount > 0) {
      selectedBbqFood = 'fish';
    } else if (selectedBbqFood === 'fish' && fishCount <= 0 && !isRoasting) {
      selectedBbqFood = 'marshmallow';
    }
  }

  function showPlayerBbqBubble(text: string, duration = 3.4): void {
    const actor = rabbits[activeIndex];
    actor.dialogueCloud.showTemporaryLine(text, duration);
    playerBbqCloudTimer = Math.max(playerBbqCloudTimer, duration);
  }

  function stopRoasting(): void {
    if (!isRoasting) return;
    isRoasting = false;
    playerBbqSeatIndex = -1;
    roastElapsed = 0;
    roastReadyShown = false;
    playerBbqEatTimer = 0;
    lastCookedBbqItemId = null;
    rabbits[activeIndex].doll.setRoastingFood(null);
    rabbits[activeIndex].doll.setRoastDoneness(0);
    syncSelectedBbqFoodForActive(false);
    updateBbqHudText();
    updateMulledWineHudText();
    updatePondHudText();
    updateSpinnerHudText();
    updateSwingHudText();
    updateSeesawHudText();
    updatePlazaBenchHudText();
    updateAuroraBedHudText();
    updateCarHudText();
    updateBikeHudText();
    updateBoatHudText();
    updateBusHudText();
    updateFerrisHudText();
    updateBalloonHudText();
    updateDojoRaidHudText();
    updateBandShowHudText();
    if (dojoRaidEvent.isActive()) {
      syncDojoRaidOverlay();
    }
    if (ferrisProposal.phase === 'intro') {
      renderProposalIntroLine(true);
    }
    updateCottageHudText();
    updateTalkHudText();
    updatePhotoHudText();
    dialogueBox.refreshLocale();
  }

  function startRoastingSelectedFood(): void {
    if (!nearBbq) return;
    stopMulledWine();
    stopFishing();
    const actor = rabbits[activeIndex];
    cancelRabbitSnackEat(actor);
    cancelRabbitWalkTreat(actor);
    const rabbitId = actor.doll.config.id;
    syncSelectedBbqFoodForActive(false);
    const food = selectedBbqFood;

    isRoasting = true;
    roastElapsed = 0;
    roastReadyShown = false;
    playerBbqEatTimer = 0;
    lastCookedBbqItemId = null;

    if (food === 'fish') {
      actor.doll.setRoastingFood('fish', peekCaughtFishColor(rabbitId));
      actor.doll.setRoastDoneness(0);
      const roastLines = t().bbq.fishRoastLines;
      showPlayerBbqBubble(roastLines[Math.floor(Math.random() * roastLines.length)], 3.2);
    } else {
      actor.doll.setRoastingFood(food);
      actor.doll.setRoastDoneness(0);
    }

    // Pick the closest BBQ stool and gently seat the player bunny on it!
    let bestSeat = 0;
    let bestDist = Infinity;
    village.bbqSeats.forEach((seat, idx) => {
      const d = Math.hypot(actor.doll.root.position.x - seat.x, actor.doll.root.position.z - seat.z);
      if (d < bestDist) {
        bestDist = d;
        bestSeat = idx;
      }
    });
    playerBbqSeatIndex = bestSeat;
    for (const r of rabbits) {
      if (r !== actor && r.bbqSeatIndex === bestSeat) {
        cancelNpcBbq(r);
      }
    }
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    updateBbqHudText();
    updateMulledWineHudText();
    updatePondHudText();
  }

  function toggleRoasting(): void {
    if (!nearBbq) return;
    if (isRoasting) {
      stopRoasting();
      stopFishing();
    } else {
      startRoastingSelectedFood();
    }
  }

  function eatBbqFoodNow(): void {
    if (!isRoasting || !roastReadyShown || playerBbqEatTimer > 0) return;
    const actor = rabbits[activeIndex];
    const rabbitId = actor.doll.config.id;
    const itemId = lastCookedBbqItemId ?? BBQ_FOOD_TO_ITEM_ID[selectedBbqFood];
    const used = inventory.useConsumable(rabbitId, itemId);
    playerBbqEatTimer = PLAYER_BBQ_EAT_DURATION;
    lastCookedBbqItemId = null;
    const tr = t();
    if (itemId === 'food_bbq_fish') {
      const lines = tr.bbq.fishEatLines;
      showPlayerBbqBubble(lines[Math.floor(Math.random() * lines.length)], 4.2);
    } else {
      const locale = getLocale();
      const lines = tr.bbq.eatLines;
      const line =
        used?.useLine?.[locale] ?? lines[Math.floor(Math.random() * lines.length)];
      showPlayerBbqBubble(line, 4.0);
    }
    updateBbqHudText();
  }

  function swapBbqFood(): void {
    const rabbitId = rabbits[activeIndex].doll.config.id;
    const foods = getAvailableBbqFoods(rabbitId);
    const curIdx = foods.indexOf(selectedBbqFood);
    selectedBbqFood = foods[(curIdx + 1 + foods.length) % foods.length];
    roastElapsed = 0;
    roastReadyShown = false;
    playerBbqEatTimer = 0;
    lastCookedBbqItemId = null;
    if (isRoasting) {
      const actor = rabbits[activeIndex];
      if (selectedBbqFood === 'fish') {
        actor.doll.setRoastingFood('fish', peekCaughtFishColor(rabbitId));
      } else {
        actor.doll.setRoastingFood(selectedBbqFood);
      }
      actor.doll.setRoastDoneness(0);
    }
    updateBbqHudText();
    updateMulledWineHudText();
    updatePondHudText();
    updateSpinnerHudText();
    updateSwingHudText();
    updateSeesawHudText();
    updatePlazaBenchHudText();
    updateAuroraBedHudText();
    updateCarHudText();
    updateBikeHudText();
    updateBoatHudText();
    updateBusHudText();
    updateFerrisHudText();
    updateBalloonHudText();
    updateDojoRaidHudText();
    updateBandShowHudText();
    if (dojoRaidEvent.isActive()) {
      syncDojoRaidOverlay();
    }
    if (ferrisProposal.phase === 'intro') {
      renderProposalIntroLine(true);
    }
    updateCottageHudText();
    updateTalkHudText();
    updatePhotoHudText();
    dialogueBox.refreshLocale();
  }

  function updateBbqHudText(): void {
    const tr = t();
    const rabbitId = rabbits[activeIndex].doll.config.id;
    const fishCount = inventory.getItemCount(rabbitId, 'food_fish_pond');
    if (selectedBbqFood === 'fish' && fishCount <= 0 && !isRoasting) {
      selectedBbqFood = 'marshmallow';
    }
    const food = selectedBbqFood;
    const foodLabel = tr.bbq.foods[food];
    const fishCountTag = food === 'fish' && fishCount > 0 ? ` (×${fishCount})` : '';
    bbqToggleBtn.textContent = isRoasting
      ? tr.bbq.promptStop
      : food === 'fish'
        ? `${tr.bbq.promptStartFish}${fishCountTag}`
        : tr.bbq.promptStart;
    bbqSwapBtn.textContent = `${tr.bbq.swapFood}: ${foodLabel}${fishCountTag}`;
    const canEatNow = isRoasting && roastReadyShown && playerBbqEatTimer <= 0;
    bbqEatBtn.textContent = tr.bbq.eatNowBtn;
    bbqEatBtn.classList.toggle('hidden', !canEatNow);
    if (!isRoasting) {
      bbqStatusEl.textContent = '';
    } else if (playerBbqEatTimer > 0) {
      bbqStatusEl.textContent = `${tr.bbq.eatingStatus}${foodLabel} 😋`;
    } else if (roastReadyShown) {
      bbqStatusEl.textContent = `${tr.bbq.readyPrefix}${foodLabel} 😋`;
    } else {
      bbqStatusEl.textContent = `${tr.bbq.roastingStatus}${foodLabel}`;
    }
  }

  bbqToggleBtn.addEventListener('click', toggleRoasting);
  bbqEatBtn.addEventListener('click', eatBbqFoodNow);
  bbqSwapBtn.addEventListener('click', swapBbqFood);

  function stopMulledWine(): void {
    if (playerMulledWineState === 'none') return;
    playerMulledWineState = 'none';
    playerMulledWinePourTimer = 0;
    rabbits[activeIndex].doll.setMulledWineVisible(false);
    updateMulledWineHudText();
  }

  function countMulledWineGuests(): number {
    let used = 0;
    for (const r of rabbits) {
      if (r.mulledWineState !== 'none') used++;
    }
    return used;
  }

  function updateMulledWineHudText(): void {
    const tr = t().mulledWine;
    mulledWineToggleBtn.textContent =
      playerMulledWineState !== 'none' ? tr.promptStop : tr.promptOrder;
    const total = mulledWineSpots.length;
    const used = Math.min(total, countMulledWineGuests());
    const full = used >= total || village.christmasStall.isBroken();
    mulledWineInviteBtn.disabled = full;
    mulledWineInviteBtn.textContent =
      used >= total ? tr.fullBtn : `${tr.inviteBtn} (${used}/${total})`;
    if (playerMulledWineState === 'waiting') {
      mulledWineStatusEl.textContent = tr.pouringStatus;
    } else if (playerMulledWineState === 'drinking') {
      mulledWineStatusEl.textContent = tr.drinkingStatus;
    } else {
      mulledWineStatusEl.textContent = '';
    }
  }

  function toggleMulledWine(): void {
    if (playerMulledWineState !== 'none') {
      stopMulledWine();
      return;
    }
    if (!nearMulledWineStall || village.christmasStall.isBroken()) return;
    stopRoasting();
    stopFishing();
    const actor = rabbits[activeIndex];
    cancelRabbitSnackEat(actor);
    cancelRabbitWalkTreat(actor);
    const tr = t().mulledWine;
    const noel = rabbits.find((r) => r.doll.config.id === 'noel') ?? null;

    playerMulledWineState = 'waiting';
    if (
      noel &&
      noel !== actor &&
      !noel.isInStallEvent &&
      !noel.isNpcDriving &&
      !noel.isNpcBiking &&
      !noel.isOnBus &&
      noel.knockedDownTimer <= 0
    ) {
      playerMulledWinePourTimer = 1.65;
      noel.noelPourTimer = 1.75;
      noel.noelPourTargetPos = actor.doll.root.position.clone();
      noel.doll.setMulledWinePitcherVisible(true);
      noel.dialogueCloud.showTemporaryLine(
        tr.noelPourLines[Math.floor(Math.random() * tr.noelPourLines.length)],
        3.6
      );
    } else if (actor.doll.config.id === 'noel') {
      playerMulledWinePourTimer = 1.05;
      actor.dialogueCloud.showTemporaryLine(
        tr.noelSelfPourLines[Math.floor(Math.random() * tr.noelSelfPourLines.length)],
        3.2
      );
    } else {
      playerMulledWinePourTimer = 1.1;
    }
    actor.velocity.set(0, 0, 0);
    updateMulledWineHudText();
  }

  function inviteBunnyToMulledWine(): void {
    if (village.christmasStall.isBroken()) return;
    const usedSpots = new Set<number>();
    for (const r of rabbits) {
      if (r.mulledWineState !== 'none' && r.mulledWineSpotIndex >= 0) {
        usedSpots.add(r.mulledWineSpotIndex);
      }
    }
    let openIdx = -1;
    for (let i = 0; i < mulledWineSpots.length; i++) {
      if (!usedSpots.has(i)) {
        openIdx = i;
        break;
      }
    }
    if (openIdx === -1) {
      updateMulledWineHudText();
      return;
    }

    const activeActor = rabbits[activeIndex];
    const stallPos = new THREE.Vector3(CHRISTMAS_STALL.x, 0, CHRISTMAS_STALL.z - 2.6);
    let best: RabbitActor | null = null;
    let bestScore = Infinity;
    for (const r of rabbits) {
      if (
        r === activeActor ||
        r.staysAtHome ||
        r.mulledWineState !== 'none' ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.inRingMatch ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isRepairingLamp ||
        r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.vehicleTransition !== null ||
        r.knockedDownTimer > 0
      ) {
        continue;
      }
      const d = Math.hypot(r.doll.root.position.x - stallPos.x, r.doll.root.position.z - stallPos.z);
      const busyPenalty =
        r.bbqState !== 'none' || r.parkState !== 'none' || r.pondState !== 'none' ? 18 : 0;
      const score = d + busyPenalty;
      if (score < bestScore) {
        bestScore = score;
        best = r;
      }
    }
    if (!best) {
      updateMulledWineHudText();
      return;
    }

    cancelNpcBbq(best);
    cancelNpcPark(best);
    cancelNpcPond(best);
    cancelNpcPlazaBench(best, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
    cancelNpcMulledWine(best);
    cancelNpcClothingStall(best);
    if (best.interactionMode !== 'none') clearInteraction(best, false);
    best.laiseeTimer = 0;
    best.laiseeTargetPos = null;
    best.chapelDutyActive = false;
    best.flyTimer = 0;
    best.kungfuPose = 'none';
    best.mulledWineSpotIndex = openIdx;
    best.mulledWineSpotTarget.copy(mulledWineSpots[openIdx]);
    best.mulledWineState = 'walking';
    best.mulledWineInvited = true;
    best.mulledWineTimer = 0;
    best.mulledWineCooldown = 0;

    const lines = t().mulledWine.inviteLines;
    best.dialogueCloud.showTemporaryLine(
      lines[Math.floor(Math.random() * lines.length)],
      3.5
    );
    updateMulledWineHudText();
  }

  mulledWineToggleBtn.addEventListener('click', toggleMulledWine);
  mulledWineInviteBtn.addEventListener('click', inviteBunnyToMulledWine);

  function updatePondHudText(): void {
    const tr = t();
    if (!isFishing) {
      pondFishBtn.textContent = tr.pond.promptFishStart;
      pondFishBtn.classList.remove('bite');
    } else if (fishingPhase === 'bite') {
      pondFishBtn.textContent = tr.pond.promptFishReel;
      pondFishBtn.classList.add('bite');
    } else {
      pondFishBtn.textContent = tr.pond.promptFishStop;
      pondFishBtn.classList.remove('bite');
    }
    pondLeaveBtn.textContent = tr.pond.promptFishLeave;
    pondLeaveBtn.classList.toggle('hidden', !isFishing);
    pondFeedBtn.textContent = tr.pond.promptFeedDuck;
    if (pondToastTimer > 0 && pondToastText) {
      pondStatusEl.textContent = pondToastText;
    } else if (isFishing) {
      if (fishingPhase === 'bite') {
        pondStatusEl.textContent = tr.pond.statusBite;
      } else if (fishingPhase === 'caught') {
        pondStatusEl.textContent = `${tr.pond.statusCaughtPrefix}${lastCaughtLabel}`;
      } else if (fishingPhase === 'empty') {
        pondStatusEl.textContent = tr.pond.statusNoFish;
      } else {
        pondStatusEl.textContent = tr.pond.statusFishing;
      }
    } else {
      pondStatusEl.textContent = '';
    }
  }

  function stopFishing(): void {
    if (!isFishing) return;
    isFishing = false;
    playerPondSpotIndex = -1;
    fishingPhase = 'waiting';
    fishingPhaseTimer = 0;
    const actor = rabbits[activeIndex];
    actor.doll.setFishingRodVisible(false);
    actor.doll.setCaughtFishColor(null);
    updatePondHudText();
  }

  function showPlayerPondBubble(text: string, duration = 2.6): void {
    const actor = rabbits[activeIndex];
    actor.dialogueCloud.showTemporaryLine(text, duration);
    playerPondCloudTimer = Math.max(playerPondCloudTimer, duration);
  }

  function isPlayerFreeForPond(): boolean {
    const actor = rabbits[activeIndex];
    return (
      !isIndoors &&
      !isDriving &&
      !isBiking &&
      playerBusRole === 'none' &&
      !actor.vehicleTransition &&
      !isWeddingPhotoActive &&
      !dialogueBox.isOpen() &&
      playerSlidePhase === 'none' &&
      playerSpinnerSeatIndex === -1 &&
      playerSwingSeatIndex === -1 &&
      playerSeesawSeatIndex === -1 &&
      playerPlazaBenchSeatIndex === -1 &&
      !isPlayerOnFerrisWheel() &&
      playerSpinnerKnockedTimer <= 0
    );
  }

  function catchPondFish(actor: (typeof rabbits)[number]): void {
    const tr = t();
    const fish = tr.pond.catches[Math.floor(Math.random() * tr.pond.catches.length)];
    lastCaughtLabel = fish.label;
    fishingPhase = 'caught';
    fishingPhaseTimer = 2.2;
    pondToastTimer = 0;
    actor.doll.setCaughtFishColor(fish.color);
    actor.verticalVelocity = 3.8;
    actor.isGrounded = false;
    const yaw = actor.doll.root.rotation.y;
    const bobberPos = actor.doll.getFishingBobberWorldPosition();
    village.spawnPondRipple(
      bobberPos ? bobberPos.x : actor.doll.root.position.x + Math.sin(yaw) * 1.9,
      bobberPos ? bobberPos.z : actor.doll.root.position.z + Math.cos(yaw) * 1.9,
      0xfff3c4,
      2.5
    );
    showPlayerPondBubble(`${tr.pond.statusCaughtPrefix}${fish.label} ✨`, 3.0);
    inventory.addItem(actor.doll.config.id, 'food_fish_pond', 1);
    const fishQueue = caughtFishColors.get(actor.doll.config.id) ?? [];
    fishQueue.push(fish.color);
    caughtFishColors.set(actor.doll.config.id, fishQueue);
    updateBbqHudText();
    const pondRares = ['head_duck_hat', 'head_crown', 'hand_carrot_wand'];
    const unownedPondRares = pondRares.filter(
      (id) => !inventory.hasItemAnywhere(actor.doll.config.id, id)
    );
    if (unownedPondRares.length > 0 && Math.random() < 0.28) {
      const rareId = unownedPondRares[Math.floor(Math.random() * unownedPondRares.length)];
      inventory.addItem(actor.doll.config.id, rareId, 1);
      showPlayerPondBubble(
        `${tr.inventory.rareFoundPrefix}${getItemName(rareId, getLocale())}`,
        4.2
      );
    }
    updatePondHudText();
  }

  function toggleFishing(): void {
    if (!isPlayerFreeForPond()) return;
    const tr = t();
    const actor = rabbits[activeIndex];
    if (isFishing) {
      if (fishingPhase === 'bite') {
        catchPondFish(actor);
      } else if (fishingPhase === 'waiting') {
        // Reel in to check if a fish is hooked — may or may not have caught one!
        if (Math.random() < 0.45) {
          catchPondFish(actor);
        } else {
          fishingPhase = 'empty';
          fishingPhaseTimer = 1.6;
          pondToastTimer = 0;
          actor.doll.setCaughtFishColor(null);
          const yaw = actor.doll.root.rotation.y;
          const bobberPos = actor.doll.getFishingBobberWorldPosition();
          village.spawnPondRipple(
            bobberPos ? bobberPos.x : actor.doll.root.position.x + Math.sin(yaw) * 1.9,
            bobberPos ? bobberPos.z : actor.doll.root.position.z + Math.cos(yaw) * 1.9,
            0xdff6ff,
            1.6
          );
          showPlayerPondBubble(tr.pond.statusNoFish, 2.2);
          updatePondHudText();
        }
      } else {
        // Recast immediately if currently showing caught fish or empty-hook check
        actor.doll.setCaughtFishColor(null);
        fishingPhase = 'waiting';
        fishingPhaseTimer = 2.8 + Math.random() * 3.8;
        updatePondHudText();
      }
      return;
    }

    const distToPond = Math.hypot(
      actor.doll.root.position.x - POND_CENTER.x,
      actor.doll.root.position.z - POND_CENTER.z
    );
    if (distToPond > POND_RADIUS + 3.2) {
      showPlayerPondBubble(tr.pond.statusTooFar, 2.2);
      return;
    }

    if (isRoasting) stopRoasting();
    if (isFishing) stopFishing();
    cancelRabbitSnackEat(actor);
    cancelRabbitWalkTreat(actor);
    let bestIdx = 0;
    let bestDist = Infinity;
    village.pondSpots.forEach((spot, idx) => {
      const d = Math.hypot(actor.doll.root.position.x - spot.x, actor.doll.root.position.z - spot.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    for (const r of rabbits) {
      if (r !== actor && r.pondSpotIndex === bestIdx) {
        cancelNpcPond(r);
      }
    }
    playerPondSpotIndex = bestIdx;
    isFishing = true;
    fishingPhase = 'waiting';
    fishingPhaseTimer = 2.8 + Math.random() * 3.8;
    pondToastTimer = 0;
    actor.doll.setFishingRodVisible(true);
    actor.doll.setCaughtFishColor(null);
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    playerController.clearQueuedActions();
    updatePondHudText();
  }

  function triggerFeedDuck(): void {
    if (!isPlayerFreeForPond()) return;
    const tr = t();
    const actor = rabbits[activeIndex];
    const distToPond = Math.hypot(
      actor.doll.root.position.x - POND_CENTER.x,
      actor.doll.root.position.z - POND_CENTER.z
    );
    if (distToPond > POND_RADIUS + 3.2) {
      showPlayerPondBubble(tr.pond.statusTooFar, 2.2);
      return;
    }
    if (isFishing) stopFishing();
    if (isRoasting) stopRoasting();
    if (isFishing) stopFishing();
    const pos = actor.doll.root.position;
    actor.doll.root.rotation.y = Math.atan2(POND_CENTER.x - pos.x, POND_CENTER.z - pos.z);
    playerFeedTimer = 0.65;
    const outcome = village.tossDuckFood(
      pos,
      undefined,
      {
        onPondBirdSnatch: () => {
          const curTr = t();
          pondToastText = curTr.pond.statusBirdSnatched;
          pondToastTimer = 3.2;
          updatePondHudText();
          const lines = curTr.pond.playerBirdSnatchLines;
          const line = lines[Math.floor(Math.random() * lines.length)];
          showPlayerPondBubble(line, 2.8);
        },
        onHandBirdSnatch: () => {
          actor.verticalVelocity = Math.max(actor.verticalVelocity, 2.6);
          actor.isGrounded = false;
          actor.doll.snapExpression('surprised', 2.6);
          playerFeedTimer = 0;
          const curTr = t();
          pondToastText = curTr.pond.statusHandAndHeadAmbush;
          pondToastTimer = 3.8;
          updatePondHudText();
        },
        onHeadBirdPeck: () => {
          actor.birdPeckedTimer = Math.max(actor.birdPeckedTimer, 2.2);
          actor.verticalVelocity = Math.max(actor.verticalVelocity, 3.0);
          actor.isGrounded = false;
          const curTr = t();
          pondToastText = curTr.pond.statusHandAndHeadAmbush;
          pondToastTimer = 3.8;
          updatePondHudText();
          const lines = curTr.pond.playerHandAmbushLines;
          const line = lines[Math.floor(Math.random() * lines.length)];
          showPlayerPondBubble(line, 3.2);
        },
        getHeadWorldPos: (out) => actor.doll.getHeadWorldPosition(out),
        getHandWorldPos: (out) => actor.doll.getRightHandWorldPosition(out),
      },
      () => actor.doll.root.rotation.y
    );
    if (outcome === 'hand_bird_ambush') {
      // Bread hasn't even been tossed yet — keep toast clear until the bird strikes!
      pondToastText = '';
      pondToastTimer = 0;
    } else {
      pondToastText = tr.pond.statusFedDuck;
      pondToastTimer = 2.4;
    }
    updatePondHudText();
  }

  pondFishBtn.addEventListener('click', toggleFishing);
  pondLeaveBtn.addEventListener('click', stopFishing);
  pondFeedBtn.addEventListener('click', triggerFeedDuck);

  // --- Interactive Merry-Go-Round (氹氹轉): sit, accelerate (inside or outside), get dizzy & fling off! ---
  const SPINNER_DIZZY_START_SPEED = 4.2;
  const SPINNER_GRAVITY = 20.0;
  const spinnerTmpPos = new THREE.Vector3();
  const spinnerTmpFwd = new THREE.Vector3();

  function pickSpinnerLine(lines: string[]): string {
    return lines[Math.floor(Math.random() * lines.length)];
  }

  type InviteParkRideKind = 'spinner' | 'swing' | 'seesaw';

  function isParkSeatReservedByNpc(anchor: THREE.Object3D): boolean {
    return rabbits.some(
      (r, idx) => idx !== activeIndex && r.parkState !== 'none' && r.parkSeatObject === anchor
    );
  }

  function countReservedParkSeats(
    seatAnchors: THREE.Object3D[],
    playerSeatIndex: number
  ): number {
    let count = playerSeatIndex >= 0 ? 1 : 0;
    for (let i = 0; i < seatAnchors.length; i++) {
      if (i !== playerSeatIndex && isParkSeatReservedByNpc(seatAnchors[i])) {
        count++;
      }
    }
    return count;
  }

  function findOpenParkSeatIndex(
    seatAnchors: THREE.Object3D[],
    playerSeatIndex: number
  ): number {
    for (let i = 0; i < seatAnchors.length; i++) {
      if (i !== playerSeatIndex && !isParkSeatReservedByNpc(seatAnchors[i])) {
        return i;
      }
    }
    return -1;
  }

  function updateParkInviteBtn(
    btn: HTMLButtonElement,
    inviteText: string,
    fullText: string,
    used: number,
    total: number
  ): void {
    const isFull = used >= total;
    btn.textContent = isFull
      ? `${fullText} (${total}/${total})`
      : `${inviteText} (${used}/${total})`;
    btn.disabled = isFull;
  }

  function findInviteCandidateForParkRide(
    kind: InviteParkRideKind,
    targetPos: THREE.Vector3
  ): RabbitActor | null {
    const candidates = rabbits
      .map((r, idx) => ({
        r,
        idx,
        busy:
          r.bbqState !== 'none' || r.parkState !== 'none' || r.interactionMode !== 'none' ? 1 : 0,
        d: r.doll.root.position.distanceTo(targetPos),
      }))
      .filter(
        ({ r, idx }) =>
          idx !== activeIndex &&
          !r.staysAtHome &&
          r.indoorRoom === null &&
          !r.isWalkingToIndoorDoor &&
          !r.talkingToPlayer &&
          !r.giftingWithPlayer &&
          r.giftReactionTimer <= 0 &&
          !r.photoPoseActive &&
          !r.chapelDutyActive &&
          r !== npcBusDriver &&
          !r.isNpcDriving &&
          !r.isNpcBiking &&
          !r.isOnBus &&
          !r.isOnOutdoorRide &&
          !r.isRepairingLamp &&
          !r.isReplacingBbqFood &&
          !r.isInStallEvent &&
          !r.isInCatwalkEvent &&
          !r.isInFounderPatrolEvent &&
          !r.vehicleTransition &&
          !r.inRingMatch &&
          !(r.parkState !== 'none' && r.parkSpotKind === kind)
      )
      .sort((a, b) => a.busy - b.busy || a.d - b.d);

    return candidates[0]?.r ?? null;
  }

  function sendInvitedBunnyToParkSeat(
    actor: RabbitActor,
    kind: InviteParkRideKind,
    seatAnchor: THREE.Object3D,
    targetPos: THREE.Vector3,
    inviteLines: string[]
  ): void {
    cancelNpcBbq(actor);
    cancelNpcPark(actor);
    cancelNpcPond(actor);
    cancelNpcPlazaBench(actor, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
    if (actor.interactionMode !== 'none') {
      clearInteraction(actor, false);
    }
    actor.knockedDownTimer = 0;
    actor.kungfuPose = 'none';
    actor.laiseeTimer = 0;
    actor.laiseeTargetPos = null;
    actor.pauseTimer = 0;
    actor.parkSpotIndex = village.parkPlaySpots.findIndex(
      (s) => s.kind === kind && s.seatObject === seatAnchor
    );
    actor.parkSpotKind = kind;
    actor.parkSeatObject = seatAnchor;
    actor.parkSpotTarget.copy(targetPos);
    actor.parkState = 'walking';
    actor.parkInvited = true;
    actor.parkTimer = 22 + Math.random() * 8;
    actor.parkCooldown = 0;
    actor.dialogueCloud.showTemporaryLine(pickSpinnerLine(inviteLines), 3.4);
  }

  function updateSpinnerHudText(): void {
    const tr = t().spinner;
    const isOnSpinner = playerSpinnerSeatIndex >= 0;
    spinnerToggleBtn.textContent = isOnSpinner ? tr.exitPrompt : tr.enterPrompt;
    spinnerSpinBtn.textContent = tr.spinBtn;
    const usedSeats = countReservedParkSeats(village.spinner.seats, playerSpinnerSeatIndex);
    updateParkInviteBtn(
      spinnerInviteBtn,
      tr.inviteBtn,
      tr.fullBtn,
      usedSeats,
      village.spinner.seats.length
    );

    const speed = village.spinner.getSpeed();
    const activeActor = rabbits[activeIndex];
    if (isOnSpinner && activeActor && activeActor.dizzy > 0.08) {
      const pct = Math.min(99, Math.round(activeActor.dizzy * 100));
      spinnerStatusEl.textContent = `${tr.dizzyLabel} 😵‍💫 ${pct}%`;
    } else if (speed >= 10.5) {
      spinnerStatusEl.textContent = tr.speedTurbo;
    } else if (speed >= SPINNER_DIZZY_START_SPEED) {
      spinnerStatusEl.textContent = tr.speedFast;
    } else {
      spinnerStatusEl.textContent = '';
    }
  }

  function syncPlayerToSpinnerSeat(actor: RabbitActor, dt: number, snap = false): void {
    if (playerSpinnerSeatIndex < 0) return;
    const seat = village.spinner.seats[playerSpinnerSeatIndex];
    if (!seat) return;
    seat.getWorldPosition(spinnerTmpPos);
    spinnerTmpPos.y -= actor.doll.getSeatedRootOffset();
    seat.getWorldDirection(spinnerTmpFwd);
    const targetYaw = Math.atan2(spinnerTmpFwd.x, spinnerTmpFwd.z);
    if (snap) {
      actor.doll.root.position.copy(spinnerTmpPos);
      actor.doll.root.rotation.y = targetYaw;
    } else {
      actor.doll.root.position.lerp(spinnerTmpPos, 1 - Math.exp(-36 * dt));
      actor.doll.root.rotation.y = targetYaw;
    }
  }

  function enterSpinner(): void {
    if (
      playerSpinnerSeatIndex >= 0 ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerPlazaBenchSeatIndex >= 0 ||
      isPlayerOnFerrisWheel() ||
      playerSpinnerKnockedTimer > 0 ||
      isIndoors ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isWeddingPhotoActive ||
      dialogueBox.isOpen()
    ) {
      return;
    }
    if (isRoasting) stopRoasting();
    if (isFishing) stopFishing();
    playerSlidePhase = 'none';
    const actor = rabbits[activeIndex];
    village.spinner.updateMatrixWorld();

    // Pick the closest unoccupied seat; if all 4 are taken, gently reclaim the closest one
    let bestFreeIdx = -1;
    let bestFreeDist = Infinity;
    let bestAnyIdx = 0;
    let bestAnyDist = Infinity;
    village.spinner.seats.forEach((seat, idx) => {
      seat.getWorldPosition(spinnerTmpPos);
      const d = Math.hypot(
        actor.doll.root.position.x - spinnerTmpPos.x,
        actor.doll.root.position.z - spinnerTmpPos.z
      );
      if (d < bestAnyDist) {
        bestAnyDist = d;
        bestAnyIdx = idx;
      }
      const occupied = rabbits.some(
        (r) => r !== actor && r.parkState !== 'none' && r.parkSeatObject === seat
      );
      if (!occupied && d < bestFreeDist) {
        bestFreeDist = d;
        bestFreeIdx = idx;
      }
    });

    const chosenIdx = bestFreeIdx >= 0 ? bestFreeIdx : bestAnyIdx;
    const chosenSeat = village.spinner.seats[chosenIdx];
    for (const r of rabbits) {
      if (r !== actor && r.parkState !== 'none' && r.parkSeatObject === chosenSeat) {
        cancelNpcPark(r);
      }
    }

    playerSpinnerSeatIndex = chosenIdx;
    actor.velocity.set(0, 0, 0);
    actor.knockVelocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.dizzyLineStage = 0;
    syncPlayerToSpinnerSeat(actor, 0, true);
    updateSpinnerHudText();
  }

  function exitSpinner(placeOutside = true): void {
    if (playerSpinnerSeatIndex < 0) return;
    const actor = rabbits[activeIndex];
    const seat = village.spinner.seats[playerSpinnerSeatIndex];
    playerSpinnerSeatIndex = -1;
    isSpinKeyHeld = false;
    actor.dizzyLineStage = 0;
    if (placeOutside && actor && seat) {
      seat.getWorldPosition(spinnerTmpPos);
      let ox = spinnerTmpPos.x - village.spinner.center.x;
      let oz = spinnerTmpPos.z - village.spinner.center.z;
      const len = Math.hypot(ox, oz);
      if (len > 1e-4) {
        ox /= len;
        oz /= len;
      } else {
        ox = 1;
        oz = 0;
      }
      const exitDist = village.spinner.radius + 1.05;
      const ex = village.spinner.center.x + ox * exitDist;
      const ez = village.spinner.center.z + oz * exitDist;
      actor.doll.root.position.set(ex, getTerrainHeight(ex, ez), ez);
      actor.velocity.set(0, 0, 0);
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
    }
    updateSpinnerHudText();
  }

  function toggleSpinner(): void {
    if (playerSpinnerSeatIndex >= 0) {
      exitSpinner(true);
    } else if (nearSpinner) {
      enterSpinner();
    }
  }

  function boostSpinner(impulse = 2.5): void {
    if (playerSpinnerSeatIndex < 0 && !nearSpinner) return;
    village.spinner.boost(impulse);
    updateSpinnerHudText();
  }

  function inviteBunnyToSpinner(): void {
    if (playerSpinnerSeatIndex < 0 && !nearSpinner) return;
    const seatIdx = findOpenParkSeatIndex(village.spinner.seats, playerSpinnerSeatIndex);
    if (seatIdx < 0) {
      updateSpinnerHudText();
      return;
    }
    const seatAnchor = village.spinner.seats[seatIdx];
    village.spinner.updateMatrixWorld();
    seatAnchor.getWorldPosition(spinnerTmpPos);
    const candidate = findInviteCandidateForParkRide('spinner', village.spinner.center);
    if (!candidate) return;
    sendInvitedBunnyToParkSeat(
      candidate,
      'spinner',
      seatAnchor,
      spinnerTmpPos,
      t().spinner.inviteLines
    );
    updateSpinnerHudText();
  }

  spinnerToggleBtn.addEventListener('click', toggleSpinner);
  spinnerInviteBtn.addEventListener('click', inviteBunnyToSpinner);
  spinnerSpinBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    boostSpinner(2.5);
    isSpinKeyHeld = true;
  });
  const releaseSpinHold = (): void => {
    isSpinKeyHeld = false;
  };
  spinnerSpinBtn.addEventListener('pointerup', releaseSpinHold);
  spinnerSpinBtn.addEventListener('pointerleave', releaseSpinHold);
  spinnerSpinBtn.addEventListener('pointercancel', releaseSpinHold);

  const swingTmpPos = new THREE.Vector3();
  const swingTmpQuat = new THREE.Quaternion();
  const swingCamTarget = new THREE.Vector3();

  function getSwingOccupant(seatIndex: number): RabbitActor | null {
    const seat = village.swingSet.seats[seatIndex];
    if (!seat) return null;
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        r.parkState === 'playing' &&
        r.parkSpotKind === 'swing' &&
        r.parkSeatObject === seat.seatAnchor
      ) {
        return r;
      }
    }
    return null;
  }

  function findSwingParkSpotIndex(seatIndex: number): number {
    const seat = village.swingSet.seats[seatIndex];
    if (!seat) return -1;
    return village.parkPlaySpots.findIndex(
      (s) => s.kind === 'swing' && s.seatObject === seat.seatAnchor
    );
  }

  function syncActorToSwingSeat(actor: RabbitActor, seatIndex: number): void {
    const seat = village.swingSet.seats[seatIndex];
    if (!seat) return;
    // Offset along seatAnchor's local -Y so the bunny's butt stays flush on the plank even upside-down in 360° loops!
    seat.seatAnchor.localToWorld(swingTmpPos.set(0, -actor.doll.getSeatedRootOffset(), 0));
    seat.seatAnchor.getWorldQuaternion(swingTmpQuat);
    actor.doll.root.position.copy(swingTmpPos);
    actor.doll.root.quaternion.copy(swingTmpQuat);
  }

  function updateSwingHudText(): void {
    const tr = t();
    const sTr = tr.swing;
    const isOnSwing = playerSwingSeatIndex >= 0;
    const canSit = isOnSwing || nearSitSwingIndex >= 0;
    const pushIdx = !isOnSwing ? nearPushSwingIndex : -1;
    const pushOccupant = pushIdx >= 0 ? getSwingOccupant(pushIdx) : null;

    swingToggleBtn.classList.toggle('hidden', !canSit);
    if (canSit) {
      swingToggleBtn.textContent = isOnSwing ? sTr.exitPrompt : sTr.enterPrompt;
    }

    swingPushBtn.classList.toggle('hidden', !pushOccupant);
    if (pushOccupant) {
      const occName = tr.rabbitNames[pushOccupant.doll.config.id] ?? pushOccupant.doll.config.name;
      swingPushBtn.textContent = `${sTr.pushBtnPrefix}${occName}${sTr.pushBtnSuffix}`;
    }

    const swingAnchors = village.swingSet.seats.map((s) => s.seatAnchor);
    const usedSwingSeats = countReservedParkSeats(swingAnchors, playerSwingSeatIndex);
    updateParkInviteBtn(
      swingInviteBtn,
      sTr.inviteBtn,
      sTr.fullBtn,
      usedSwingSeats,
      swingAnchors.length
    );

    const activeSeatIdx = isOnSwing ? playerSwingSeatIndex : pushIdx;
    if (activeSeatIdx >= 0) {
      const energyRatio = village.swingSet.getEnergyRatio(activeSeatIdx);
      const looping = village.swingSet.isLooping(activeSeatIdx);
      if (looping) {
        swingStatusEl.textContent = sTr.loopStatus;
      } else if (energyRatio >= 0.72) {
        swingStatusEl.textContent = sTr.almostLoopStatus;
      } else if (energyRatio >= 0.28) {
        swingStatusEl.textContent = sTr.higherStatus;
      } else {
        swingStatusEl.textContent = isOnSwing ? sTr.swingingHint : '';
      }
    } else {
      swingStatusEl.textContent = '';
    }
  }

  function enterSwing(seatIndex: number): void {
    const seat = village.swingSet.seats[seatIndex];
    if (
      !seat ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerPlazaBenchSeatIndex >= 0 ||
      isPlayerOnFerrisWheel() ||
      playerSpinnerSeatIndex >= 0 ||
      playerSpinnerKnockedTimer > 0 ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isRoasting ||
      isIndoors ||
      isWeddingPhotoActive ||
      getSwingOccupant(seatIndex) !== null
    ) {
      return;
    }
    const actor = rabbits[activeIndex];
    if (actor.vehicleTransition) return;
    cancelNpcPark(actor);
    // Reassign any NPC merely walking toward this seat so they don't climb on top of the player
    for (const r of rabbits) {
      if (r !== actor && r.parkState === 'walking' && r.parkSeatObject === seat.seatAnchor) {
        cancelNpcPark(r);
      }
    }
    village.swingSet.updateMatrixWorld();
    playerSwingSeatIndex = seatIndex;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.setSelected(false);
    syncActorToSwingSeat(actor, seatIndex);
    updateSwingHudText();
  }

  function exitSwing(placeOutside = true): void {
    if (playerSwingSeatIndex < 0) return;
    const actor = rabbits[activeIndex];
    const seat = village.swingSet.seats[playerSwingSeatIndex];
    playerSwingSeatIndex = -1;
    actor.doll.setSelected(true);
    actor.doll.root.rotation.set(0, seat.yaw, 0);
    if (placeOutside) {
      const ex = seat.restPos.x + Math.sin(seat.yaw) * 1.45;
      const ez = seat.restPos.z + Math.cos(seat.yaw) * 1.45;
      actor.doll.root.position.set(ex, getTerrainHeight(ex, ez), ez);
      resolveCircleCollisions(actor.doll.root.position, 0.5, village.colliders);
      actor.doll.root.position.y = getTerrainHeight(
        actor.doll.root.position.x,
        actor.doll.root.position.z
      );
    }
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    updateSwingHudText();
  }

  function toggleSwing(): void {
    if (playerSwingSeatIndex >= 0) {
      exitSwing(true);
    } else if (nearSitSwingIndex >= 0) {
      enterSwing(nearSitSwingIndex);
    } else if (nearPushSwingIndex >= 0) {
      pushSwing(nearPushSwingIndex);
    }
  }

  function pushSwing(seatIndex: number): void {
    const seat = village.swingSet.seats[seatIndex];
    const occupant = getSwingOccupant(seatIndex);
    if (!seat || !occupant || playerSwingSeatIndex >= 0) return;
    const player = rabbits[activeIndex];
    const dx = seat.restPos.x - player.doll.root.position.x;
    const dz = seat.restPos.z - player.doll.root.position.z;
    // Push away from the player along the swing's arc when starting from rest
    const dotFwd = dx * Math.sin(seat.yaw) + dz * Math.cos(seat.yaw);
    const preferredDir = dotFwd >= 0 ? -1 : 1;
    const res = village.swingSet.push(seatIndex, preferredDir);
    if (Math.hypot(dx, dz) > 0.05) {
      player.doll.root.rotation.y = Math.atan2(dx, dz);
    }
    playerSwingPushTimer = 0.28;
    // Keep the bunny happily seated while being pushed!
    occupant.parkTimer = Math.max(occupant.parkTimer, 12.0);
    const sTr = t().swing;
    if (res.isLooping && !swingWasLooping[seatIndex]) {
      swingWasLooping[seatIndex] = true;
      occupant.dialogueCloud.showTemporaryLine(pickSpinnerLine(sTr.loopLines), 3.0);
      swingLineCooldowns[seatIndex] = 2.0;
    } else if (swingLineCooldowns[seatIndex] <= 0) {
      const lines = res.isLooping ? sTr.loopLines : sTr.pushLines;
      occupant.dialogueCloud.showTemporaryLine(pickSpinnerLine(lines), 2.5);
      swingLineCooldowns[seatIndex] = 1.5;
    }
    updateSwingHudText();
  }

  function inviteBunnyToSwing(): void {
    if (playerSwingSeatIndex < 0 && nearSitSwingIndex < 0 && nearPushSwingIndex < 0) return;
    const anchors = village.swingSet.seats.map((s) => s.seatAnchor);
    const seatIdx = findOpenParkSeatIndex(anchors, playerSwingSeatIndex);
    if (seatIdx < 0) {
      updateSwingHudText();
      return;
    }
    const seat = village.swingSet.seats[seatIdx];
    const candidate = findInviteCandidateForParkRide('swing', seat.restPos);
    if (!candidate) return;
    sendInvitedBunnyToParkSeat(
      candidate,
      'swing',
      seat.seatAnchor,
      seat.restPos,
      t().swing.inviteLines
    );
    updateSwingHudText();
  }

  swingToggleBtn.addEventListener('click', toggleSwing);
  swingInviteBtn.addEventListener('click', inviteBunnyToSwing);
  swingPushBtn.addEventListener('click', () => {
    if (nearPushSwingIndex >= 0) {
      pushSwing(nearPushSwingIndex);
    }
  });

  const seesawTmpPos = new THREE.Vector3();
  const seesawCamTarget = new THREE.Vector3();

  function isGiantSeesawRider(actor: RabbitActor): boolean {
    return actor.doll.config.id === 'barnaby';
  }

  function getSeesawNpcOccupant(seatIndex: number): RabbitActor | null {
    const seat = village.seesaw.seats[seatIndex];
    if (!seat) return null;
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        r.parkState === 'playing' &&
        r.parkSpotKind === 'seesaw' &&
        r.parkSeatObject === seat.seatAnchor
      ) {
        return r;
      }
    }
    return null;
  }

  function getSeesawRider(seatIndex: number): RabbitActor | null {
    if (playerSeesawSeatIndex === seatIndex) {
      return rabbits[activeIndex] ?? null;
    }
    return getSeesawNpcOccupant(seatIndex);
  }

  function findSeesawParkSpotIndex(seatIndex: number): number {
    const seat = village.seesaw.seats[seatIndex];
    if (!seat) return -1;
    return village.parkPlaySpots.findIndex(
      (s) => s.kind === 'seesaw' && s.seatObject === seat.seatAnchor
    );
  }

  function syncActorToSeesawSeat(actor: RabbitActor, seatIndex: number): void {
    const seat = village.seesaw.seats[seatIndex];
    if (!seat) return;
    seat.seatAnchor.getWorldPosition(seesawTmpPos);
    const bounce = village.seesaw.getSeatBounce(seatIndex);
    actor.seesawBounceY = bounce.y;
    actor.seesawBounceVy = bounce.vy;
    actor.doll.root.position.set(
      seesawTmpPos.x,
      seesawTmpPos.y - actor.doll.getSeatedRootOffset() + bounce.y,
      seesawTmpPos.z
    );
    actor.doll.root.rotation.set(0, seat.yaw, 0);
  }

  function updateSeesawHudText(): void {
    const sTr = t().seesaw;
    const isOnSeesaw = playerSeesawSeatIndex >= 0;
    const canSit = isOnSeesaw || nearSitSeesawIndex >= 0;
    const player = rabbits[activeIndex];
    const isGiant = Boolean(player && isGiantSeesawRider(player));

    seesawToggleBtn.classList.toggle('hidden', !canSit);
    if (canSit) {
      seesawToggleBtn.textContent = isOnSeesaw ? sTr.exitPrompt : sTr.enterPrompt;
    }

    const seesawAnchors = village.seesaw.seats.map((s) => s.seatAnchor);
    const usedSeesawSeats = countReservedParkSeats(seesawAnchors, playerSeesawSeatIndex);
    updateParkInviteBtn(
      seesawInviteBtn,
      sTr.inviteBtn,
      sTr.fullBtn,
      usedSeesawSeats,
      seesawAnchors.length
    );

    seesawPumpBtn.classList.toggle('hidden', !isOnSeesaw);
    if (isOnSeesaw) {
      seesawPumpBtn.textContent = isGiant ? sTr.giantPumpBtn : sTr.pumpBtn;
      const otherIdx = playerSeesawSeatIndex === 0 ? 1 : 0;
      const hasPartner = getSeesawNpcOccupant(otherIdx) !== null;
      const powerRatio = village.seesaw.getPowerRatio();
      const giantPower = village.seesaw.getGiantPower();
      if (isGiant) {
        if (!hasPartner) {
          seesawStatusEl.textContent = sTr.giantWaitHint;
        } else if (giantPower >= 1.25) {
          seesawStatusEl.textContent = sTr.giantMegaStatus;
        } else if (giantPower >= 0.25) {
          seesawStatusEl.textContent = sTr.giantBounceStatus;
        } else {
          seesawStatusEl.textContent = sTr.giantReadyHint;
        }
      } else if (powerRatio >= 0.78) {
        seesawStatusEl.textContent = sTr.maxRockStatus;
      } else if (powerRatio >= 0.3) {
        seesawStatusEl.textContent = sTr.fasterStatus;
      } else {
        seesawStatusEl.textContent = sTr.ridingHint;
      }
    } else {
      seesawStatusEl.textContent = '';
    }
  }

  function enterSeesaw(seatIndex: number): void {
    const seat = village.seesaw.seats[seatIndex];
    if (
      !seat ||
      playerSeesawSeatIndex >= 0 ||
      playerSwingSeatIndex >= 0 ||
      playerSpinnerSeatIndex >= 0 ||
      playerPlazaBenchSeatIndex >= 0 ||
      playerSpinnerKnockedTimer > 0 ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isRoasting ||
      isIndoors ||
      isWeddingPhotoActive ||
      getSeesawNpcOccupant(seatIndex) !== null
    ) {
      return;
    }
    const actor = rabbits[activeIndex];
    if (actor.vehicleTransition) return;
    cancelNpcPark(actor);
    for (const r of rabbits) {
      if (r !== actor && r.parkState === 'walking' && r.parkSeatObject === seat.seatAnchor) {
        cancelNpcPark(r);
      }
    }
    village.seesaw.updateMatrixWorld();
    village.seesaw.clearSeatBounce(seatIndex);
    playerSeesawSeatIndex = seatIndex;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.seesawBounceY = 0;
    actor.seesawBounceVy = 0;
    actor.doll.setSelected(false);
    syncActorToSeesawSeat(actor, seatIndex);
    updateSeesawHudText();
  }

  function exitSeesaw(placeOutside = true): void {
    if (playerSeesawSeatIndex < 0) return;
    const actor = rabbits[activeIndex];
    const seat = village.seesaw.seats[playerSeesawSeatIndex];
    village.seesaw.clearSeatBounce(playerSeesawSeatIndex);
    playerSeesawSeatIndex = -1;
    actor.seesawBounceY = 0;
    actor.seesawBounceVy = 0;
    actor.doll.setSelected(true);
    actor.doll.root.rotation.set(0, seat.yaw, 0);
    if (placeOutside) {
      const ex = seat.restPos.x;
      const ez = seat.restPos.z + 1.28;
      actor.doll.root.position.set(ex, getTerrainHeight(ex, ez), ez);
      resolveCircleCollisions(actor.doll.root.position, 0.5, village.colliders);
      actor.doll.root.position.y = getTerrainHeight(
        actor.doll.root.position.x,
        actor.doll.root.position.z
      );
    }
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    updateSeesawHudText();
  }

  function toggleSeesaw(): void {
    if (playerSeesawSeatIndex >= 0) {
      exitSeesaw(true);
    } else if (nearSitSeesawIndex >= 0) {
      enterSeesaw(nearSitSeesawIndex);
    }
  }

  function pumpSeesaw(): void {
    if (playerSeesawSeatIndex < 0) return;
    const actor = rabbits[activeIndex];
    const otherIdx = playerSeesawSeatIndex === 0 ? 1 : 0;
    const partner = getSeesawNpcOccupant(otherIdx);
    if (partner) {
      partner.parkTimer = Math.max(partner.parkTimer, 14.0);
    }
    village.seesaw.pump(playerSeesawSeatIndex, isGiantSeesawRider(actor), partner !== null);
    updateSeesawHudText();
  }

  function inviteBunnyToSeesaw(): void {
    if (playerSeesawSeatIndex < 0 && nearSitSeesawIndex < 0) return;
    const anchors = village.seesaw.seats.map((s) => s.seatAnchor);
    const seatIdx = findOpenParkSeatIndex(anchors, playerSeesawSeatIndex);
    if (seatIdx < 0) {
      updateSeesawHudText();
      return;
    }
    const seat = village.seesaw.seats[seatIdx];
    const candidate = findInviteCandidateForParkRide('seesaw', seat.restPos);
    if (!candidate) return;
    sendInvitedBunnyToParkSeat(
      candidate,
      'seesaw',
      seat.seatAnchor,
      seat.restPos,
      t().seesaw.inviteLines
    );
    updateSeesawHudText();
  }

  seesawToggleBtn.addEventListener('click', toggleSeesaw);
  seesawPumpBtn.addEventListener('click', pumpSeesaw);
  seesawInviteBtn.addEventListener('click', inviteBunnyToSeesaw);

  // --- Sunny Plaza Wooden Bench (sit for normal bunnies, nap lengthwise for 訓覺兔!) ---
  function isSleepyBunny(actor: RabbitActor): boolean {
    return actor.doll.config.id === 'bluebell';
  }

  function getPlazaBenchNpcSleeper(): RabbitActor | null {
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      if (rabbits[i].plazaBenchState === 'sleeping') return rabbits[i];
    }
    return null;
  }

  function getPlazaBenchSeatNpcOccupant(seatIndex: number): RabbitActor | null {
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        (r.plazaBenchState === 'sitting' || r.plazaBenchState === 'walking') &&
        r.plazaBenchSeatIndex === seatIndex &&
        !isSleepyBunny(r)
      ) {
        return r;
      }
    }
    return null;
  }

  function placeActorOnPlazaBenchSeat(actor: RabbitActor, seatIndex: number): void {
    const seat = village.plazaBench.seats[seatIndex] ?? village.plazaBench.seats[0];
    actor.doll.root.position.set(
      seat.seatPos.x,
      seat.seatPos.y - actor.doll.getSeatedRootOffset(),
      seat.seatPos.z
    );
    actor.doll.root.rotation.set(0, seat.yaw, 0);
  }

  function placeActorSleepingOnPlazaBench(actor: RabbitActor): void {
    const scale = actor.doll.config.scale ?? 1;
    village.plazaBench.getSleepPos(scale, actor.doll.root.position);
    actor.doll.root.rotation.set(0, village.plazaBench.sleepYaw, 0);
  }

  function updatePlazaBenchHudText(): void {
    const tr = t().plazaBench;
    const activeActor = rabbits[activeIndex];
    const isOnBench = playerPlazaBenchSeatIndex >= 0;
    const activeIsSleepy = activeActor ? isSleepyBunny(activeActor) : false;
    const npcSleeper = getPlazaBenchNpcSleeper();
    const sleepAccent = playerPlazaBenchSleeping || activeIsSleepy || npcSleeper !== null;
    benchPromptEl.classList.toggle('sleep-mode', sleepAccent);

    if (isOnBench) {
      benchToggleBtn.textContent = playerPlazaBenchSleeping ? tr.wakePrompt : tr.standPrompt;
    } else if (activeIsSleepy) {
      benchToggleBtn.textContent = tr.sleepPrompt;
    } else {
      benchToggleBtn.textContent = tr.sitPrompt;
    }

    // Show invite button when sitting (not sleeping) or near a non-sleeping bench
    const hideInvite = playerPlazaBenchSleeping || (activeIsSleepy && !isOnBench) || npcSleeper !== null;
    benchInviteBtn.classList.toggle('hidden', hideInvite);
    if (!hideInvite) {
      let usedCount = playerPlazaBenchSeatIndex >= 0 ? 1 : 0;
      for (let i = 0; i < rabbits.length; i++) {
        if (i === activeIndex) continue;
        if (rabbits[i].plazaBenchState !== 'none') usedCount++;
      }
      const isFull = usedCount >= village.plazaBench.seats.length;
      benchInviteBtn.disabled = isFull;
      benchInviteBtn.textContent = isFull ? tr.fullBtn : tr.inviteBtn;
    }

    if (playerPlazaBenchSleeping) {
      benchStatusEl.textContent = tr.sleepingStatus;
    } else if (isOnBench) {
      benchStatusEl.textContent = tr.sittingHint;
    } else if (npcSleeper && !activeIsSleepy) {
      benchStatusEl.textContent = tr.sleepyOccupiedHint;
    } else {
      benchStatusEl.textContent = '';
    }
  }

  function enterPlazaBench(): void {
    if (
      playerPlazaBenchSeatIndex >= 0 ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerSpinnerSeatIndex >= 0 ||
      isPlayerOnFerrisWheel() ||
      playerSpinnerKnockedTimer > 0 ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isRoasting ||
      isFishing ||
      isIndoors ||
      isWeddingPhotoActive ||
      dialogueBox.isOpen()
    ) {
      return;
    }
    const actor = rabbits[activeIndex];
    if (actor.vehicleTransition) return;
    stopMulledWine();
    cancelNpcPlazaBench(actor);

    const tr = t().plazaBench;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.setSelected(false);

    if (isSleepyBunny(actor)) {
      // 訓覺兔 stretches out lengthwise across the sunny wooden bench!
      for (let i = 0; i < rabbits.length; i++) {
        if (i === activeIndex) continue;
        const r = rabbits[i];
        if (r.plazaBenchState !== 'none') {
          const standPos =
            r.plazaBenchState === 'sleeping'
              ? village.plazaBench.sleepStandPos
              : village.plazaBench.seats[r.plazaBenchSeatIndex]?.standPos ??
                village.plazaBench.sleepStandPos;
          cancelNpcPlazaBench(r, standPos, village.plazaBench.yaw);
        }
      }
      playerPlazaBenchSeatIndex = 0;
      playerPlazaBenchSleeping = true;
      placeActorSleepingOnPlazaBench(actor);
      const line = tr.sleepLines[Math.floor(Math.random() * tr.sleepLines.length)];
      actor.dialogueCloud.showTemporaryLine(line, 4.6);
      playerBenchCloudTimer = 4.6;
    } else {
      // If 訓覺兔 is stretched out napping on the bench, gently nudge her awake so we can sit!
      const npcSleeper = getPlazaBenchNpcSleeper();
      if (npcSleeper) {
        cancelNpcPlazaBench(npcSleeper, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
        const wakeLine = tr.wakeUpLines[Math.floor(Math.random() * tr.wakeUpLines.length)];
        npcSleeper.dialogueCloud.showTemporaryLine(wakeLine, 4.0);
      }
      // Also cancel any Sleepy Rabbit NPC currently walking over to nap
      for (let i = 0; i < rabbits.length; i++) {
        if (i !== activeIndex && isSleepyBunny(rabbits[i]) && rabbits[i].plazaBenchState !== 'none') {
          cancelNpcPlazaBench(rabbits[i]);
        }
      }

      // Pick the closest open seat; if both are occupied by NPCs, politely reclaim the closest one
      let chosenIdx = -1;
      let bestFreeDist = Infinity;
      let bestAnyIdx = 0;
      let bestAnyDist = Infinity;
      for (const seat of village.plazaBench.seats) {
        const d = Math.hypot(
          actor.doll.root.position.x - seat.seatPos.x,
          actor.doll.root.position.z - seat.seatPos.z
        );
        if (d < bestAnyDist) {
          bestAnyDist = d;
          bestAnyIdx = seat.index;
        }
        if (getPlazaBenchSeatNpcOccupant(seat.index) === null && d < bestFreeDist) {
          bestFreeDist = d;
          chosenIdx = seat.index;
        }
      }
      if (chosenIdx < 0) {
        chosenIdx = bestAnyIdx;
        const occupant = getPlazaBenchSeatNpcOccupant(chosenIdx);
        if (occupant) {
          cancelNpcPlazaBench(
            occupant,
            village.plazaBench.seats[chosenIdx].standPos,
            village.plazaBench.yaw
          );
        }
      }

      playerPlazaBenchSeatIndex = chosenIdx;
      playerPlazaBenchSleeping = false;
      placeActorOnPlazaBenchSeat(actor, chosenIdx);
      const line = tr.sitLines[Math.floor(Math.random() * tr.sitLines.length)];
      actor.dialogueCloud.showTemporaryLine(line, 4.0);
      playerBenchCloudTimer = 4.0;
    }
    updatePlazaBenchHudText();
  }

  function exitPlazaBench(placeOutside = true): void {
    if (playerPlazaBenchSeatIndex < 0) return;
    const actor = rabbits[activeIndex];
    const wasSleeping = playerPlazaBenchSleeping;
    const seat = village.plazaBench.seats[playerPlazaBenchSeatIndex] ?? village.plazaBench.seats[0];
    playerPlazaBenchSeatIndex = -1;
    playerPlazaBenchSleeping = false;
    playerBenchCloudTimer = 0;
    actor.doll.setSelected(true);
    actor.doll.root.rotation.set(0, village.plazaBench.yaw, 0);
    if (placeOutside) {
      const standPos = wasSleeping ? village.plazaBench.sleepStandPos : seat.standPos;
      actor.doll.root.position.copy(standPos);
      resolveCircleCollisions(actor.doll.root.position, 0.5, village.colliders);
      actor.doll.root.position.y = getTerrainHeight(
        actor.doll.root.position.x,
        actor.doll.root.position.z
      );
    }
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    updatePlazaBenchHudText();
  }

  function togglePlazaBench(): void {
    if (playerPlazaBenchSeatIndex >= 0) {
      exitPlazaBench(true);
    } else if (nearPlazaBench) {
      enterPlazaBench();
    }
  }

  function inviteBunnyToPlazaBench(): void {
    if (playerPlazaBenchSleeping || getPlazaBenchNpcSleeper() !== null) return;
    if (playerPlazaBenchSeatIndex < 0 && !nearPlazaBench) return;
    let openIdx = -1;
    for (const seat of village.plazaBench.seats) {
      if (playerPlazaBenchSeatIndex === seat.index) continue;
      if (getPlazaBenchSeatNpcOccupant(seat.index) === null) {
        openIdx = seat.index;
        break;
      }
    }
    if (openIdx < 0) {
      updatePlazaBenchHudText();
      return;
    }

    let best: RabbitActor | null = null;
    let bestScore = Infinity;
    const targetSeat = village.plazaBench.seats[openIdx];
    const benchHasSomeone =
      playerPlazaBenchSeatIndex >= 0 ||
      rabbits.some((r, idx) => idx !== activeIndex && r.plazaBenchState !== 'none');

    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (
        r.staysAtHome ||
        r.indoorRoom !== null ||
        r.isWalkingToIndoorDoor ||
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
        r.vehicleTransition !== null ||
        r.inRingMatch ||
        r.knockedDownTimer > 0 ||
        r.plazaBenchState !== 'none'
      ) {
        continue;
      }
      // If someone is already sitting, invite a sitting buddy (not Sleepy who wants the whole bench to nap!)
      if (benchHasSomeone && isSleepyBunny(r)) continue;
      const dist = Math.hypot(
        r.doll.root.position.x - targetSeat.standPos.x,
        r.doll.root.position.z - targetSeat.standPos.z
      );
      const busyPenalty =
        r.bbqState !== 'none' || r.parkState !== 'none' || r.pondState !== 'none' ? 18 : 0;
      const score = dist + busyPenalty;
      if (score < bestScore) {
        bestScore = score;
        best = r;
      }
    }
    if (!best) return;

    cancelNpcBbq(best);
    cancelNpcPark(best);
    cancelNpcPond(best);
    cancelNpcMulledWine(best);
    cancelNpcClothingStall(best);
    clearInteraction(best, false);
    best.plazaBenchState = 'walking';
    best.plazaBenchSeatIndex = isSleepyBunny(best) ? 0 : openIdx;
    best.plazaBenchTimer = isSleepyBunny(best) ? 24.0 : 18.0;
    best.plazaBenchInvited = true;
    const tr = t().plazaBench;
    const lines = isSleepyBunny(best) ? tr.sleepLines : tr.inviteLines;
    best.dialogueCloud.showTemporaryLine(lines[Math.floor(Math.random() * lines.length)], 3.4);
    updatePlazaBenchHudText();
  }

  benchToggleBtn.addEventListener('click', togglePlazaBench);
  benchInviteBtn.addEventListener('click', inviteBunnyToPlazaBench);

  // --- Finnish Aurora Glass Igloo Stargazing Bed (press E at night to lie down & watch Northern Lights!) ---
  function updateAuroraBedHudText(): void {
    const tr = t().auroraBed;
    if (playerAuroraBedIndex >= 0) {
      auroraBedToggleBtn.textContent = tr.standPrompt;
      auroraBedStatusEl.textContent = tr.watchingStatus;
    } else {
      auroraBedToggleBtn.textContent = tr.liePrompt;
      auroraBedStatusEl.textContent = '';
    }
  }

  function placeActorOnAuroraBed(actor: RabbitActor, bedIndex: number): void {
    const bed = village.auroraIglooBeds[bedIndex];
    if (!bed) return;
    const scale = actor.doll.config.scale ?? 1;
    bed.getSleepPos(scale, actor.doll.root.position);
    actor.doll.root.rotation.set(0, bed.sleepYaw, 0);
  }

  function enterAuroraBed(bedIndex: number): void {
    if (
      isIndoors ||
      activeTimeOfDay !== 'night' ||
      playerAuroraBedIndex >= 0 ||
      bedIndex < 0 ||
      bedIndex >= village.auroraIglooBeds.length
    ) {
      return;
    }
    const actor = rabbits[activeIndex];
    if (!actor) return;
    playerAuroraBedIndex = bedIndex;
    playerAuroraBedTimer = 0;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.setSelected(false);
    placeActorOnAuroraBed(actor, bedIndex);
    const lines = t().auroraBed.watchLines;
    if (lines.length > 0) {
      actor.dialogueCloud.showTemporaryLine(
        lines[Math.floor(Math.random() * lines.length)],
        5.0
      );
    }
    updateAuroraBedHudText();
  }

  function exitAuroraBed(placeOutside = true): void {
    if (playerAuroraBedIndex < 0) return;
    const bed = village.auroraIglooBeds[playerAuroraBedIndex];
    playerAuroraBedIndex = -1;
    playerAuroraBedTimer = 0;
    const actor = rabbits[activeIndex];
    if (actor) {
      actor.doll.root.visible = true;
      actor.doll.setSelected(true);
      if (placeOutside && bed) {
        actor.doll.root.position.copy(bed.standPos);
        actor.doll.root.rotation.set(0, bed.sleepYaw, 0);
        resolveCircleCollisions(actor.doll.root.position, 0.5, village.colliders);
        actor.doll.root.position.y = getTerrainHeight(
          actor.doll.root.position.x,
          actor.doll.root.position.z
        );
      }
      actor.velocity.set(0, 0, 0);
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
    }
    updateAuroraBedHudText();
  }

  function toggleAuroraBed(): void {
    if (playerAuroraBedIndex >= 0) {
      exitAuroraBed(true);
    } else if (nearAuroraBedIndex >= 0 && activeTimeOfDay === 'night') {
      enterAuroraBed(nearAuroraBedIndex);
    }
  }

  auroraBedToggleBtn.addEventListener('click', toggleAuroraBed);

  // --- Autonomous NPC Playground AI (seesaw pumping, outside swing pushing to 360°, spinner speeding) ---
  const npcSeesawPumpCooldowns = [2.5 + Math.random() * 3.5, 2.5 + Math.random() * 3.5];
  const npcSeesawBurstRemaining = [0, 0];
  const npcSeesawBurstStepTimers = [0, 0];

  interface NpcSwingPushState {
    actor: RabbitActor;
    seatIndex: number;
    pushTimer: number;
    pushesDone: number;
    extraLoopPushes: number;
    reachedLoop: boolean;
    finishTimer: number;
    walkElapsed: number;
  }
  let npcSwingPusher: NpcSwingPushState | null = null;
  let npcSwingPushCooldown = 4.5 + Math.random() * 5.5;
  const npcSwingStandPos = new THREE.Vector3();

  let npcSpinnerBoostCooldown = 3.5 + Math.random() * 4.5;
  let npcSpinnerBurstTimer = 0;
  let npcSpinnerTargetSpeed = 0;

  function getSwingRider(seatIndex: number): RabbitActor | null {
    if (playerSwingSeatIndex === seatIndex) {
      return rabbits[activeIndex] ?? null;
    }
    return getSwingOccupant(seatIndex);
  }

  function getSwingPushStandPos(seatIndex: number, out: THREE.Vector3): THREE.Vector3 {
    const seat = village.swingSet.seats[seatIndex];
    const dist = 1.55;
    out.set(
      seat.restPos.x - Math.sin(seat.yaw) * dist,
      0,
      seat.restPos.z - Math.cos(seat.yaw) * dist
    );
    out.y = getTerrainHeight(out.x, out.z);
    return out;
  }

  function clearNpcSwingPusher(cancelPark = true): void {
    if (!npcSwingPusher) return;
    const { actor } = npcSwingPusher;
    if (
      cancelPark &&
      actor.parkState !== 'none' &&
      actor.parkSpotKind === 'swing' &&
      actor.parkSeatObject === null
    ) {
      cancelNpcPark(actor);
    }
    npcSwingPusher = null;
    npcSwingPushCooldown = 9.0 + Math.random() * 10.0;
  }

  function isEligibleSwingPusher(actor: RabbitActor, index: number): boolean {
    return (
      index !== activeIndex &&
      !actor.staysAtHome &&
      !actor.photoPoseActive &&
      !actor.chapelDutyActive &&
      actor !== npcBusDriver &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      !actor.isRepairingLamp &&
      !actor.isLaunchingFireworks &&
      !boatReturn.isActiveFor(actor) &&
      !actor.isReplacingBbqFood &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      !actor.isInFounderPatrolEvent &&
      actor.indoorRoom === null &&
      !actor.isWalkingToIndoorDoor &&
      actor.vehicleTransition === null &&
      !actor.inRingMatch &&
      actor.knockedDownTimer <= 0 &&
      actor.interactionMode === 'none' &&
      actor.bbqState === 'none' &&
      actor.plazaBenchState === 'none' &&
      actor.parkState === 'none' &&
      actor.kungfuPose === 'none' &&
      actor.flyTimer <= 0
    );
  }

  function updateNpcPlaygroundAi(dt: number): void {
    // 1. Seesaw (搖搖板): seated NPCs occasionally pump in playful bursts
    for (let sIdx = 0; sIdx < village.seesaw.seats.length; sIdx++) {
      const npc = !isWeddingPhotoActive ? getSeesawNpcOccupant(sIdx) : null;
      if (!npc) {
        npcSeesawBurstRemaining[sIdx] = 0;
        npcSeesawBurstStepTimers[sIdx] = 0;
        if (npcSeesawPumpCooldowns[sIdx] < 1.8) {
          npcSeesawPumpCooldowns[sIdx] = 1.8 + Math.random() * 2.4;
        }
        continue;
      }
      if (npcSeesawBurstRemaining[sIdx] > 0) {
        npcSeesawBurstStepTimers[sIdx] -= dt;
        if (npcSeesawBurstStepTimers[sIdx] <= 0) {
          const otherIdx = sIdx === 0 ? 1 : 0;
          const otherRider = getSeesawRider(otherIdx);
          const otherNpc = getSeesawNpcOccupant(otherIdx);
          if (otherNpc) {
            otherNpc.parkTimer = Math.max(otherNpc.parkTimer, 10.0);
          }
          const isGiant = isGiantSeesawRider(npc);
          village.seesaw.pump(sIdx, isGiant, otherRider !== null);
          npcSeesawBurstRemaining[sIdx]--;
          npcSeesawBurstStepTimers[sIdx] = isGiant
            ? 0.55 + Math.random() * 0.3
            : 0.36 + Math.random() * 0.28;
        }
      } else {
        npcSeesawPumpCooldowns[sIdx] -= dt;
        if (npcSeesawPumpCooldowns[sIdx] <= 0) {
          const isGiant = isGiantSeesawRider(npc);
          npcSeesawBurstRemaining[sIdx] = isGiant
            ? 2 + Math.floor(Math.random() * 2)
            : 2 + Math.floor(Math.random() * 3);
          npcSeesawBurstStepTimers[sIdx] = 0;
          npcSeesawPumpCooldowns[sIdx] = isGiant
            ? 6.5 + Math.random() * 6.0
            : 3.2 + Math.random() * 5.0;
          if (seesawLineCooldowns[sIdx] <= 0 && Math.random() < 0.55) {
            npc.dialogueCloud.showTemporaryLine(pickSpinnerLine(t().seesaw.npcPumpLines), 2.5);
            seesawLineCooldowns[sIdx] = 2.4;
          }
        }
      }
    }

    // 2. Swing (千秋): an idle NPC occasionally walks behind a rider and pushes them into a 360° loop
    if (isWeddingPhotoActive || isIndoors) {
      clearNpcSwingPusher(true);
    } else if (npcSwingPusher) {
      const state = npcSwingPusher;
      const { actor, seatIndex } = state;
      const stillValid =
        actor !== rabbits[activeIndex] &&
        !actor.staysAtHome &&
        !actor.photoPoseActive &&
        !actor.chapelDutyActive &&
        actor !== npcBusDriver &&
        !actor.isNpcDriving &&
        !actor.isNpcBiking &&
        !actor.isOnBus &&
        !actor.isRepairingLamp &&
        !actor.isReplacingBbqFood &&
      !actor.isInStallEvent &&
        !actor.isInCatwalkEvent &&
        !actor.isInFounderPatrolEvent &&
        actor.vehicleTransition === null &&
        !actor.inRingMatch &&
        actor.knockedDownTimer <= 0 &&
        actor.interactionMode === 'none' &&
        actor.bbqState === 'none' &&
        actor.parkState !== 'none' &&
        actor.parkSpotKind === 'swing' &&
        actor.parkSeatObject === null;
      const rider = getSwingRider(seatIndex);
      if (!stillValid) {
        clearNpcSwingPusher(false);
      } else if (!rider) {
        clearNpcSwingPusher(true);
      } else {
        if (rider !== rabbits[activeIndex]) {
          rider.parkTimer = Math.max(rider.parkTimer, 10.0);
        }
        const seat = village.swingSet.seats[seatIndex];
        if (actor.parkState === 'walking') {
          state.walkElapsed += dt;
          if (state.walkElapsed > 18.0) {
            clearNpcSwingPusher(true);
          } else {
            getSwingPushStandPos(seatIndex, actor.parkSpotTarget);
          }
        } else {
          actor.parkTimer = Math.max(actor.parkTimer, 8.0);
          const dx = seat.restPos.x - actor.doll.root.position.x;
          const dz = seat.restPos.z - actor.doll.root.position.z;
          if (Math.hypot(dx, dz) > 0.05) {
            actor.doll.root.rotation.y = Math.atan2(dx, dz);
          }
          if (state.finishTimer > 0) {
            state.finishTimer -= dt;
            if (state.finishTimer <= 0) {
              clearNpcSwingPusher(true);
            }
          } else {
            state.pushTimer -= dt;
            if (state.pushTimer <= 0) {
              const dotFwd = dx * Math.sin(seat.yaw) + dz * Math.cos(seat.yaw);
              const preferredDir = dotFwd >= 0 ? -1 : 1;
              const res = village.swingSet.push(seatIndex, preferredDir);
              actor.pushTimer = 0.32;
              state.pushesDone++;
              const sTr = t().swing;
              if (state.pushesDone === 1) {
                actor.dialogueCloud.showTemporaryLine(pickSpinnerLine(sTr.npcPusherLines), 2.8);
              }
              if (res.isLooping && !swingWasLooping[seatIndex]) {
                swingWasLooping[seatIndex] = true;
                rider.dialogueCloud.showTemporaryLine(pickSpinnerLine(sTr.loopLines), 3.0);
                if (playerSwingSeatIndex === seatIndex) {
                  playerSpinnerCloudTimer = Math.max(playerSpinnerCloudTimer, 3.0);
                }
                swingLineCooldowns[seatIndex] = 2.0;
              } else if (swingLineCooldowns[seatIndex] <= 0) {
                const lines = res.isLooping ? sTr.loopLines : sTr.pushLines;
                rider.dialogueCloud.showTemporaryLine(pickSpinnerLine(lines), 2.5);
                if (playerSwingSeatIndex === seatIndex) {
                  playerSpinnerCloudTimer = Math.max(playerSpinnerCloudTimer, 2.5);
                }
                swingLineCooldowns[seatIndex] = 1.5;
              }
              if (res.isLooping && !state.reachedLoop) {
                state.reachedLoop = true;
                state.extraLoopPushes = 1 + Math.floor(Math.random() * 2);
              }
              if (state.reachedLoop) {
                if (state.extraLoopPushes > 0) {
                  state.extraLoopPushes--;
                  state.pushTimer = 0.68 + Math.random() * 0.25;
                } else {
                  state.finishTimer = 1.4 + Math.random() * 0.8;
                }
              } else if (state.pushesDone >= 7) {
                state.finishTimer = 1.0;
              } else {
                state.pushTimer = 0.52 + Math.random() * 0.22;
              }
              if (playerSwingSeatIndex === seatIndex || nearPushSwingIndex === seatIndex) {
                updateSwingHudText();
              }
            }
          }
        }
      }
    } else {
      npcSwingPushCooldown -= dt;
      if (npcSwingPushCooldown <= 0) {
        const occupiedSeats: number[] = [];
        for (let sIdx = 0; sIdx < village.swingSet.seats.length; sIdx++) {
          if (getSwingRider(sIdx) !== null && !village.swingSet.isLooping(sIdx)) {
            occupiedSeats.push(sIdx);
          }
        }
        if (occupiedSeats.length === 0) {
          npcSwingPushCooldown = 3.0 + Math.random() * 3.0;
        } else {
          const seatIndex = occupiedSeats[Math.floor(Math.random() * occupiedSeats.length)];
          const standPos = getSwingPushStandPos(seatIndex, npcSwingStandPos);
          let bestActor: RabbitActor | null = null;
          let bestDist = 32;
          for (let i = 0; i < rabbits.length; i++) {
            const candidate = rabbits[i];
            if (!isEligibleSwingPusher(candidate, i)) continue;
            const d = candidate.doll.root.position.distanceTo(standPos);
            if (d < bestDist) {
              bestDist = d;
              bestActor = candidate;
            }
          }
          if (bestActor) {
            bestActor.pauseTimer = 0;
            bestActor.parkSpotIndex = -1;
            bestActor.parkSpotKind = 'swing';
            bestActor.parkSeatObject = null;
            bestActor.parkSpotTarget.copy(standPos);
            bestActor.parkState = 'walking';
            bestActor.parkInvited = false;
            bestActor.parkTimer = 18.0;
            bestActor.parkCooldown = 0;
            npcSwingPusher = {
              actor: bestActor,
              seatIndex,
              pushTimer: 0.25,
              pushesDone: 0,
              extraLoopPushes: 0,
              reachedLoop: false,
              finishTimer: 0,
              walkElapsed: 0,
            };
          } else {
            npcSwingPushCooldown = 3.5 + Math.random() * 3.5;
          }
        }
      }
    }

    // 3. Spinner (氹氹轉): seated NPCs occasionally spin it faster (sometimes turbo!)
    const spinnerNpcs: RabbitActor[] = [];
    if (!isWeddingPhotoActive) {
      for (let i = 0; i < rabbits.length; i++) {
        if (i === activeIndex) continue;
        const r = rabbits[i];
        if (r.parkState === 'playing' && r.parkSpotKind === 'spinner') {
          spinnerNpcs.push(r);
        }
      }
    }
    if (spinnerNpcs.length === 0) {
      npcSpinnerBurstTimer = 0;
      if (npcSpinnerBoostCooldown < 2.2) {
        npcSpinnerBoostCooldown = 2.2 + Math.random() * 2.5;
      }
    } else if (npcSpinnerBurstTimer > 0) {
      npcSpinnerBurstTimer -= dt;
      if (village.spinner.getSpeed() < npcSpinnerTargetSpeed) {
        village.spinner.boost(dt * 4.0);
      }
    } else {
      npcSpinnerBoostCooldown -= dt;
      if (npcSpinnerBoostCooldown <= 0) {
        const booster = spinnerNpcs[Math.floor(Math.random() * spinnerNpcs.length)];
        const isTurbo = Math.random() < 0.38;
        npcSpinnerTargetSpeed = isTurbo
          ? 11.5 + Math.random() * 4.5
          : 5.5 + Math.random() * 3.8;
        npcSpinnerBurstTimer = isTurbo
          ? 2.4 + Math.random() * 1.4
          : 1.3 + Math.random() * 1.2;
        npcSpinnerBoostCooldown = isTurbo
          ? 8.0 + Math.random() * 6.0
          : 4.5 + Math.random() * 5.0;
        if (booster.dizzy < 0.65) {
          booster.dialogueCloud.showTemporaryLine(pickSpinnerLine(t().spinner.npcBoostLines), 2.5);
        }
      }
    }
  }

  function selectRabbit(index: number): void {
    if (index < 0 || index >= rabbits.length) return;
    exitWeddingPhoto();
    dialogueBox.close();
    closeGiftPicker();
    rabbits[index].giftingWithPlayer = false;
    rabbits[index].giftReactionTimer = 0;
    rabbits[index].giftReactionHopTimer = 0;
    const prevWasHaohaoInLobby =
      isIndoors &&
      currentIndoorKind === 'lobby256' &&
      rabbits[activeIndex].doll.config.id === 'haohao' &&
      index !== activeIndex;
    if (isIndoors) {
      exitCottage();
    }
    boats.release(rabbits[index]);
    picnicGathering.releaseActor(rabbits[index]);
    const prevActor = rabbits[activeIndex];
    if (prevWasHaohaoInLobby) {
      prevActor.indoorRoom = 'lobby256';
      prevActor.doll.root.visible = false;
    }
    if (index !== activeIndex && ferrisProposal.bigB === prevActor) {
      cancelFerrisProposal(true);
    }
    if (prevActor.vehicleTransition) {
      prevActor.vehicleTransition = null;
    }
    // Detach the previous rabbit even when taking over an NPC vehicle below.
    exitCar(true);
    if (boats.rowing) {
      boats.leave(village.colliders);
      updateBoatHudText();
    }
    exitBike(true);
    exitBus(true);
    stopRoasting();
    stopFishing();
    stopMulledWine();
    exitSpinner(true);
    // Keep the previous rabbit seated on the swing as an NPC when switching away so you can walk over and push them!
    if (playerSwingSeatIndex >= 0 && index !== activeIndex) {
      const keptIdx = playerSwingSeatIndex;
      const keptSeat = village.swingSet.seats[keptIdx];
      playerSwingSeatIndex = -1;
      prevActor.parkState = 'playing';
      prevActor.parkSpotKind = 'swing';
      prevActor.parkSeatObject = keptSeat.seatAnchor;
      prevActor.parkSpotTarget.copy(keptSeat.restPos);
      prevActor.parkSpotIndex = findSwingParkSpotIndex(keptIdx);
      prevActor.parkTimer = 20.0;
      prevActor.parkCooldown = 0;
      prevActor.velocity.set(0, 0, 0);
      prevActor.verticalVelocity = 0;
      prevActor.isGrounded = true;
      updateSwingHudText();
    }
    // Keep the previous rabbit seated on the seesaw as an NPC so you can switch to Giant B and launch them!
    if (playerSeesawSeatIndex >= 0 && index !== activeIndex) {
      const keptIdx = playerSeesawSeatIndex;
      const keptSeat = village.seesaw.seats[keptIdx];
      playerSeesawSeatIndex = -1;
      prevActor.parkState = 'playing';
      prevActor.parkSpotKind = 'seesaw';
      prevActor.parkSeatObject = keptSeat.seatAnchor;
      prevActor.parkSpotTarget.copy(keptSeat.restPos);
      prevActor.parkSpotIndex = findSeesawParkSpotIndex(keptIdx);
      prevActor.parkTimer = 28.0;
      prevActor.parkCooldown = 0;
      prevActor.velocity.set(0, 0, 0);
      prevActor.verticalVelocity = 0;
      prevActor.isGrounded = true;
      updateSeesawHudText();
    }
    // Keep the previous rabbit sitting or napping on the sunny plaza wooden bench as an NPC when switching away!
    if (playerPlazaBenchSeatIndex >= 0 && index !== activeIndex) {
      const keptIdx = playerPlazaBenchSeatIndex;
      const keptSleeping = playerPlazaBenchSleeping;
      playerPlazaBenchSeatIndex = -1;
      playerPlazaBenchSleeping = false;
      playerBenchCloudTimer = 0;
      prevActor.plazaBenchState = keptSleeping ? 'sleeping' : 'sitting';
      prevActor.plazaBenchSeatIndex = keptIdx;
      prevActor.plazaBenchTimer = keptSleeping ? 36.0 : 24.0;
      prevActor.plazaBenchCooldown = 0;
      prevActor.plazaBenchInvited = false;
      prevActor.velocity.set(0, 0, 0);
      prevActor.verticalVelocity = 0;
      prevActor.isGrounded = true;
      updatePlazaBenchHudText();
    }
    if (playerAuroraBedIndex >= 0 && index !== activeIndex) {
      exitAuroraBed(true);
    }
    playerSpinnerKnockedTimer = 0;
    playerSpinnerCloudTimer = 0;
    playerSlidePhase = 'none';
    // If the user switches to the bunny currently NPC-driving, seamlessly take over!
    const targetActor = rabbits[index];
    const indoorTakeover = indoorOccupancy.claimIndoorActorForPlayer(targetActor);
    if (indoorTakeover) {
      const targetDoor = indoorOccupancy.getDoorForRoom(indoorTakeover.room);
      activeIndex = index;
      rabbits.forEach((actor, idx) => {
        actor.doll.setSelected(idx === activeIndex);
      });
      pillButtons.forEach((btn, idx) => {
        btn.classList.toggle('active', idx === activeIndex);
      });
      if (targetDoor) {
        enterCottage(targetDoor);
        if (indoorTakeover.role === 'chief') {
          sitInChiefChair();
        } else if (indoorTakeover.role === 'sofa') {
          interior.setTvOn(true);
          indoorOccupancy.setLivingTvOn(true);
          sitOnSofa();
        } else if (indoorTakeover.role === 'macbook') {
          startUsingMacbook();
        } else if (indoorTakeover.role === 'diner' && indoorTakeover.slotIndex >= 0) {
          sitAtDiningTable(indoorTakeover.slotIndex);
        } else if (indoorTakeover.role === 'chef') {
          targetActor.doll.root.position.copy(interior.kitchenCookSpot);
          targetActor.doll.root.rotation.set(0, interior.kitchenCookYaw, 0);
        } else if (indoorTakeover.role === 'gym' && indoorTakeover.slotIndex >= 0) {
          startGymTraining(indoorTakeover.slotIndex);
        } else if (indoorTakeover.role === 'lobby') {
          sitOnLobbySofa();
        }
      } else {
        targetActor.doll.root.visible = true;
      }
      updateFerrisHudText();
      updatePlazaBenchHudText();
      updateInventoryHud();
      backpackModal.refresh();
      clothingShopModal.close();
      return;
    }
    // If the user switches to 皓皓兔 while on duty at 256 Reception, seamlessly enter 256 Lobby as 皓皓兔!
    if (targetActor.doll.config.id === 'haohao' && targetActor.indoorRoom === 'lobby256') {
      targetActor.indoorRoom = null;
      targetActor.doll.root.visible = true;
      activeIndex = index;
      rabbits.forEach((actor, idx) => {
        actor.doll.setSelected(idx === activeIndex);
      });
      pillButtons.forEach((btn, idx) => {
        btn.classList.toggle('active', idx === activeIndex);
      });
      const lobbyDoor = indoorOccupancy.getDoorForRoom('lobby256');
      if (lobbyDoor) {
        enterCottage(lobbyDoor);
        targetActor.doll.root.position.copy(lobby256Interior.receptionSpot);
        targetActor.doll.root.rotation.set(0, 0, 0);
      }
      updateFerrisHudText();
      updatePlazaBenchHudText();
      updateInventoryHud();
      backpackModal.refresh();
      clothingShopModal.close();
      return;
    }
    if (boatReturn.isActiveFor(targetActor)) {
      boatReturn.cancel(targetActor);
    }
    if (iceCreamTruck.isActiveFor(targetActor)) {
      iceCreamTruck.cancelForActor(targetActor, scene);
    }
    if (lampRepair.isActiveFor(targetActor)) {
      lampRepair.cancel(targetActor);
    }
    if (bbqReplace.isActiveFor(targetActor)) {
      bbqReplace.cancel(targetActor);
    }
    if (stallEvent.isActiveFor(targetActor)) {
      stallEvent.releaseActor(targetActor);
    }
    if (catwalkEvent.isActiveFor(targetActor)) {
      catwalkEvent.releaseActor(targetActor);
    }
    if (founderPatrolEvent.isActiveFor(targetActor)) {
      founderPatrolEvent.releaseActor(targetActor);
    }
    if (chiefLecture.isActiveFor(targetActor)) {
      chiefLecture.cancel(isIndoors);
    }
    if (targetActor.vehicleTransition) {
      targetActor.vehicleTransition = null;
    }
    const targetFerris = ferrisRiders.get(targetActor);
    if (targetFerris && targetFerris.phase === 'queued') {
      detachNpcFromFerrisWheel(targetActor, false);
    }
    const targetBalloon = balloonRiders.get(targetActor);
    if (targetBalloon && targetBalloon.phase === 'walking') {
      detachNpcFromHotAirBalloon(targetActor, false);
    }
    if (balloonFireworks.isActiveFor(targetActor)) {
      balloonFireworks.cancel(targetActor);
    }
    if (npcDriver && npcDriver === targetActor) {
      npcDriver = null;
      targetActor.isNpcDriving = false;
      isDriving = true;
      drivenCarKind = 'car';
      activeIndex = index;
      rabbits.forEach((actor) => actor.doll.setSelected(false));
      pillButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
      updateCarHudText();
      return;
    }
    if (npcBiker && npcBiker === targetActor) {
      npcBiker = null;
      targetActor.isNpcBiking = false;
      isBiking = true;
      activeIndex = index;
      rabbits.forEach((actor) => actor.doll.setSelected(false));
      pillButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
      updateBikeHudText();
      return;
    }
    if (npcBusDriver && npcBusDriver === targetActor) {
      npcBusDriver = null;
      playerBusRole = 'driver';
      playerBusSeatIndex = -1;
      activeIndex = index;
      rabbits.forEach((actor) => actor.doll.setSelected(false));
      pillButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
      updateBusHudText();
      return;
    }
    const passengerIdx = busPassengerSeats.indexOf(targetActor);
    if (passengerIdx >= 0) {
      playerBusRole = 'passenger';
      playerBusSeatIndex = passengerIdx;
      activeIndex = index;
      rabbits.forEach((actor) => actor.doll.setSelected(false));
      pillButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
      updateBusHudText();
      return;
    }
    if (
      targetActor.parkState === 'playing' &&
      targetActor.parkSpotKind === 'swing' &&
      targetActor.parkSeatObject
    ) {
      const swingIdx = village.swingSet.seats.findIndex(
        (s) => s.seatAnchor === targetActor.parkSeatObject
      );
      if (swingIdx >= 0) {
        cancelNpcPark(targetActor);
        playerSwingSeatIndex = swingIdx;
        activeIndex = index;
        rabbits.forEach((actor) => actor.doll.setSelected(false));
        pillButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
        syncActorToSwingSeat(targetActor, swingIdx);
        updateSwingHudText();
        return;
      }
    }
    if (
      targetActor.parkState === 'playing' &&
      targetActor.parkSpotKind === 'seesaw' &&
      targetActor.parkSeatObject
    ) {
      const seesawIdx = village.seesaw.seats.findIndex(
        (s) => s.seatAnchor === targetActor.parkSeatObject
      );
      if (seesawIdx >= 0) {
        cancelNpcPark(targetActor);
        playerSeesawSeatIndex = seesawIdx;
        activeIndex = index;
        rabbits.forEach((actor) => actor.doll.setSelected(false));
        pillButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
        syncActorToSeesawSeat(targetActor, seesawIdx);
        updateSeesawHudText();
        return;
      }
    }
    if (targetActor.plazaBenchState === 'sitting' || targetActor.plazaBenchState === 'sleeping') {
      const wasSleeping = targetActor.plazaBenchState === 'sleeping';
      const benchSeatIdx = targetActor.plazaBenchSeatIndex >= 0 ? targetActor.plazaBenchSeatIndex : 0;
      cancelNpcPlazaBench(targetActor);
      playerPlazaBenchSeatIndex = benchSeatIdx;
      playerPlazaBenchSleeping = wasSleeping;
      activeIndex = index;
      rabbits.forEach((actor) => actor.doll.setSelected(false));
      pillButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
      if (wasSleeping) {
        placeActorSleepingOnPlazaBench(targetActor);
      } else {
        placeActorOnPlazaBenchSeat(targetActor, benchSeatIdx);
      }
      updatePlazaBenchHudText();
      updateInventoryHud();
      backpackModal.refresh();
      clothingShopModal.close();
      return;
    }
    // If the user switches to a rabbit who just caught a fish on the way to BBQ, put it in their backpack!
    if (
      targetActor.pendingFishBbq ||
      (targetActor.bbqState === 'walking' && targetActor.bbqFood === 'fish')
    ) {
      const carriedColor = targetActor.bbqFishColor ?? '#ff9a3c';
      inventory.addItem(targetActor.doll.config.id, 'food_fish_pond', 1);
      const q = caughtFishColors.get(targetActor.doll.config.id) ?? [];
      q.push(carriedColor);
      caughtFishColors.set(targetActor.doll.config.id, q);
      cancelNpcBbq(targetActor);
    }
    const targetWasInsideOwnHome = targetActor.homeRoutine === 'atHomeInside';
    const targetHomeLookupId = targetActor.currentHomeTargetId ?? targetActor.doll.config.id;
    const targetOwnHomeRec = village.rabbitHomes.get(targetHomeLookupId);
    if (targetActor.isInHomeGathering) {
      homeGathering.releaseActor(targetActor, false);
    }
    if (targetActor.homeRoutine !== 'out') {
      cancelRabbitHomeRoutine(targetActor, !targetWasInsideOwnHome);
    }
    if (targetActor.isPlayingSnowPiano) {
      village.releaseSnowPianoRabbit(targetActor);
    }
    activeIndex = index;
    syncSelectedBbqFoodForActive(nearBbq);
    updateBbqHudText();
    rabbits.forEach((actor, idx) => {
      actor.doll.setSelected(
        idx === activeIndex &&
          playerSwingSeatIndex < 0 &&
          playerSeesawSeatIndex < 0 &&
          playerPlazaBenchSeatIndex < 0
      );
    });
    pillButtons.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === activeIndex);
    });
    if (targetWasInsideOwnHome && targetOwnHomeRec) {
      enterCottage(targetOwnHomeRec.doorSpot);
      updateFerrisHudText();
      updatePlazaBenchHudText();
      updateInventoryHud();
      backpackModal.refresh();
      clothingShopModal.close();
      return;
    }
    if (isLockBackMode && !isWeddingPhotoActive) {
      followCamera.followBackYaw(getActiveFacingYaw(), 0, true);
    }
    updateFerrisHudText();
    updatePlazaBenchHudText();
    updateInventoryHud();
    backpackModal.refresh();
    clothingShopModal.close();
  }

  rabbits.forEach((actor, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rabbit-pill';
    const keyLabel = idx < 9 ? String(idx + 1) : idx === 9 ? '0' : '';
    btn.innerHTML = `
      <span class="rabbit-swatch" style="background:${actor.doll.config.furColor}; --shirt-color:${actor.doll.config.shirtColor}"></span>
      <span class="rabbit-name">${actor.doll.config.name}</span>
      <span class="rabbit-home-badge" aria-hidden="true">🏠</span>
      <span class="rabbit-gathering-badge" aria-hidden="true">🎉</span>
      ${keyLabel ? `<span class="rabbit-key">${keyLabel}</span>` : ''}
    `;
    btn.addEventListener('click', () => selectRabbit(idx));
    switcherEl.appendChild(btn);
    pillButtons.push(btn);
    pillNameEls.push(btn.querySelector('.rabbit-name') as HTMLSpanElement);
  });

  let isLockBackMode = false;
  playerController.setLockBackMode(isLockBackMode);

  function getActiveFacingYaw(): number {
    if (isDriving) return getDrivenCar().root.rotation.y;
    if (isBiking) return bike.root.rotation.y;
    if (playerBusRole === 'driver') return bus.root.rotation.y;
    if (playerSwingSeatIndex >= 0) return village.swingSet.seats[playerSwingSeatIndex].yaw;
    if (playerSeesawSeatIndex >= 0) return village.seesaw.seats[playerSeesawSeatIndex].yaw;
    if (playerPlazaBenchSeatIndex >= 0) return village.plazaBench.yaw;
    return rabbits[activeIndex].doll.root.rotation.y;
  }

  function updateLockBackHud(): void {
    const tr = t();
    ctrlMoveEl.textContent = (boats.rowing || isLockBackMode) ? tr.controls.moveBackLock : tr.controls.move;
    ctrlOrbitKeyEl.textContent = isLockBackMode ? 'Drag' : 'Drag / ↑↓←→';
    ctrlLockBackEl.textContent = tr.controls.lockBack;
    backLockBtn.textContent = isLockBackMode ? tr.controls.lockBackBtnOn : tr.controls.lockBackBtnOff;
    backLockBtn.classList.toggle('active', isLockBackMode);
    backLockBtn.setAttribute('aria-pressed', String(isLockBackMode));
  }

  function setLockBackMode(enabled: boolean): void {
    if (isLockBackMode === enabled) {
      updateLockBackHud();
      return;
    }
    isLockBackMode = enabled;
    playerController.setLockBackMode(isLockBackMode);
    followCamera.clearFreeLook();
    if (isLockBackMode && !isWeddingPhotoActive) {
      followCamera.followBackYaw(getActiveFacingYaw(), 0, true);
    }
    updateLockBackHud();
  }

  backLockBtn.addEventListener('click', () => setLockBackMode(!isLockBackMode));

  function findNearestGiftTarget(): RabbitActor | null {
    if (nearTalkRabbit && nearTalkRabbit !== rabbits[activeIndex]) {
      return nearTalkRabbit;
    }
    const active = rabbits[activeIndex];
    const pos = active.doll.root.position;
    let best: RabbitActor | null = null;
    let bestDist = 4.6;
    for (const r of rabbits) {
      if (r === active) continue;
      const d = Math.hypot(r.doll.root.position.x - pos.x, r.doll.root.position.z - pos.z);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  }

  function updateInventoryHud(): void {
    const tr = t().inventory;
    const active = rabbits[activeIndex];
    backpackBtnLabelEl.textContent = tr.btnBackpack;
    equipmentBtnLabelEl.textContent = tr.btnEquipment;
    ctrlBackpackEl.textContent = tr.btnBackpack;
    ctrlEquipmentEl.textContent = tr.btnEquipment;
    backpackBtn.setAttribute('aria-label', tr.btnBackpack);
    equipmentBtn.setAttribute('aria-label', tr.btnEquipment);
    if (goHomeBtnLabelEl && goHomeBtn) {
      const homeLabel = t().cottage.goHomeBtnLabel;
      goHomeBtnLabelEl.textContent = homeLabel;
      goHomeBtn.setAttribute('aria-label', homeLabel);
    }
    backpackCountPillEl.textContent = String(inventory.getTotalItemCount(active.doll.config.id));
    const open = backpackModal.isOpen();
    const tab = backpackModal.getActiveTab();
    backpackBtn.classList.toggle('active', open && tab === 'backpack');
    equipmentBtn.classList.toggle('active', open && tab === 'equipment');
    backpackBtn.setAttribute('aria-expanded', String(open && tab === 'backpack'));
    equipmentBtn.setAttribute('aria-expanded', String(open && tab === 'equipment'));
  }

  const backpackModal = new BackpackModal(inventory, {
    getContext: () => {
      const active = rabbits[activeIndex];
      const tr = t();
      const near = findNearestGiftTarget();
      return {
        id: active.doll.config.id,
        name: tr.rabbitNames[active.doll.config.id] ?? active.doll.config.name,
        swatchColor: active.doll.config.furColor,
        nearBbq,
        nearbyRabbit: near
          ? {
              id: near.doll.config.id,
              name: tr.rabbitNames[near.doll.config.id] ?? near.doll.config.name,
            }
          : null,
      };
    },
    onGrillFishAtBbq: () => {
      if (!nearBbq) return;
      const rabbitId = rabbits[activeIndex].doll.config.id;
      if (inventory.getItemCount(rabbitId, 'food_fish_pond') <= 0) return;
      selectedBbqFood = 'fish';
      if (isRoasting) {
        roastElapsed = 0;
        roastReadyShown = false;
        playerBbqEatTimer = 0;
        lastCookedBbqItemId = null;
        rabbits[activeIndex].doll.setRoastingFood('fish', peekCaughtFishColor(rabbitId));
        rabbits[activeIndex].doll.setRoastDoneness(0);
        updateBbqHudText();
      } else {
        startRoastingSelectedFood();
      }
    },
    onUseConsumable: (rabbitId, itemId) => {
      if (itemId === 'photo_balloon_couple') {
        backpackModal.close();
        const isEn = getLocale() === 'en';
        if (savedBalloonCouplePhotoUrl) {
          openPolaroidModal(
            savedBalloonCouplePhotoUrl,
            isEn
              ? 'Pak Yin ❤️ Man Sim · Starry Balloon Photo 🎈📸'
              : '王柏然 ❤️ 梁敏嬋 · 熱氣球星空合照 🎈📸',
            isEn ? 'Close ✨' : '關閉相片 ✨',
            'rabbit-kingdom-balloon-photo.png'
          );
        } else {
          showPlayerBbqBubble(
            isEn
              ? '📸 Starry Balloon Photo · Treasured safely in your backpack! ✨'
              : '📸 熱氣球星空合照 · 珍藏喺背包入面嘅美好回憶！✨',
            3.6
          );
        }
        return;
      }
      const used = inventory.useConsumable(rabbitId, itemId);
      if (!used) return;
      const actor = rabbits.find((r) => r.doll.config.id === rabbitId);
      if (actor) {
        backpackModal.close();
        const fishColor = itemId === 'food_fish_pond' ? shiftCaughtFishColor(rabbitId) : null;
        startRabbitSnackEat(actor, itemId, 3.8, fishColor);
        const locale = getLocale();
        const line = used.useLine?.[locale] ?? `${used.icon} ${getItemName(itemId, locale)} ✨`;
        if (actor === rabbits[activeIndex]) {
          showPlayerBbqBubble(line, 4.2);
        } else {
          actor.dialogueCloud.showTemporaryLine(line, 4.2);
        }
      }
    },
    onGiftItem: (fromRabbitId, toRabbitId, itemId, fromSlot?: EquipmentSlot) => {
      performGiftItem(fromRabbitId, toRabbitId, itemId, fromSlot);
    },
    onOpenChange: () => {
      updateInventoryHud();
    },
  });

  function pauseNpcForGiftInteraction(target: RabbitActor): void {
    cancelNpcFerrisQueue(target);
    cancelRabbitHomeRoutine(target, false);
    indoorOccupancy.abortDoorWalk(target, 16);
    if (boatReturn.isActiveFor(target)) {
      boatReturn.cancel(target);
    }
    if (lampRepair.isActiveFor(target)) {
      lampRepair.cancel(target);
    }
    if (bbqReplace.isActiveFor(target)) {
      bbqReplace.cancel(target);
    }
    if (stallEvent.isActiveFor(target)) {
      stallEvent.releaseActor(target);
    }
    if (catwalkEvent.isActiveFor(target)) {
      catwalkEvent.releaseActor(target);
    }
    if (founderPatrolEvent.isActiveFor(target)) {
      founderPatrolEvent.releaseActor(target);
    }
    if (chiefLecture.isActiveFor(target)) {
      chiefLecture.cancel(isIndoors);
    }
    cancelNpcBbq(target);
    cancelNpcPark(target);
    cancelNpcPond(target);
    cancelNpcMulledWine(target);
    cancelNpcClothingStall(target);
    cancelNpcTreatShop(target);
    cancelNpcPlazaBench(target, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
    if (target.interactionMode !== 'none') {
      clearInteraction(target, false);
    }
    target.inRingMatch = false;
    target.ringState = 'none';
    target.vehicleTransition = null;
    target.laiseeTimer = 0;
    target.laiseeTargetPos = null;
    target.velocity.set(0, 0, 0);
  }

  function performGiftItem(
    fromRabbitId: string,
    toRabbitId: string,
    itemId: string,
    fromSlot?: EquipmentSlot
  ): void {
    const def = getItemDef(itemId);
    const isEquipment = def?.category === 'equipment' && Boolean(def.slot);
    if (!inventory.giftItem(fromRabbitId, toRabbitId, itemId, fromSlot, isEquipment)) return;

    const fromActor = rabbits.find((r) => r.doll.config.id === fromRabbitId);
    const toActor = rabbits.find((r) => r.doll.config.id === toRabbitId);
    const locale = getLocale();
    const tr = t().inventory;

    // Always auto-close gifting UI immediately so the player can watch the recipient's reaction!
    giftPicker.close();
    backpackModal.close();

    if (fromActor) {
      if (fromActor === rabbits[activeIndex]) {
        showPlayerBbqBubble(`${tr.giftedBubble} (${getItemName(itemId, locale)})`, 3.4);
      } else {
        fromActor.dialogueCloud.showTemporaryLine(
          `${tr.giftedBubble} (${getItemName(itemId, locale)})`,
          3.4
        );
      }
    }

    if (toActor) {
      toActor.giftingWithPlayer = false;
      const isFreeOnFoot =
        toActor.indoorRoom === null &&
        !toActor.isNpcDriving &&
        !toActor.isNpcBiking &&
        !toActor.isOnBus &&
        !toActor.isOnOutdoorRide &&
        !toActor.inRingMatch &&
        toActor.vehicleTransition === null &&
        toActor.knockedDownTimer <= 0;
      const canEatGift =
        def?.category === 'consumable' &&
        isFreeOnFoot &&
        toActor.bbqState === 'none' &&
        toActor.pondState === 'none' &&
        toActor.parkState === 'none' &&
        toActor.mulledWineState === 'none' &&
        toActor.treatShopState === 'none' &&
        toActor.plazaBenchState === 'none';

      if (canEatGift) {
        pauseNpcForGiftInteraction(toActor);
        toActor.giftReactionTimer = 4.0;
        toActor.giftReactionHopTimer = 0;
        toActor.doll.snapExpression('happy', 4.0);
        startRabbitSnackEat(toActor, itemId, 4.0);
      } else {
        if (isFreeOnFoot) {
          pauseNpcForGiftInteraction(toActor);
          toActor.giftReactionTimer = 3.2;
          toActor.giftReactionHopTimer = 0.85;
          toActor.doll.snapExpression('happy', 3.2);
        }
        if (toActor.isGrounded) {
          toActor.verticalVelocity = 3.6;
          toActor.isGrounded = false;
        }
      }

      const reactionPool = isEquipment ? tr.receivedEquipGiftLines : tr.receivedGiftLines;
      const reaction =
        def?.giftReaction?.[locale] ??
        reactionPool[Math.floor(Math.random() * reactionPool.length)];
      toActor.dialogueCloud.showTemporaryLine(reaction, 4.2);
    }
  }

  const giftPicker = new GiftPicker(inventory, {
    getFromRabbitId: () => rabbits[activeIndex].doll.config.id,
    onSelectGift: (fromRabbitId, toActor, itemId, fromSlot) => {
      performGiftItem(fromRabbitId, toActor.doll.config.id, itemId, fromSlot);
      sfxSystem.playUiChime();
    },
    onClose: (target) => {
      target.giftingWithPlayer = false;
      playerController.clearQueuedActions();
    },
  });

  function isGiftPickerOpen(): boolean {
    return giftPicker.isOpen();
  }

  function closeGiftPicker(): void {
    giftPicker.close();
  }

  function startGiftingTo(target: RabbitActor | null): void {
    if (!target || !canPlayerStartTalk() || !isRabbitAvailableForTalk(target)) return;
    if (isSettingsOpen()) closeSettingsModal();
    backpackModal.close();
    clothingShopModal.close();
    const player = rabbits[activeIndex];
    pauseNpcForGiftInteraction(target);
    target.giftingWithPlayer = true;
    target.giftReactionTimer = 0;
    target.giftReactionHopTimer = 0;
    target.doll.snapExpression('blush', 2.5);
    player.velocity.set(0, 0, 0);
    playerController.clearQueuedActions();
    giftPicker.open(target);
    sfxSystem.playUiOpen();
  }

  inventory.onChange((rabbitId) => {
    const actor = rabbits.find((r) => r.doll.config.id === rabbitId);
    if (actor) {
      actor.doll.applyEquipment(inventory.getEquipped(rabbitId));
    }
    if (rabbits[activeIndex]?.doll.config.id === rabbitId) {
      updateBbqHudText();
    }
    updateInventoryHud();
  });

  backpackBtn.addEventListener('click', () => {
    if (isSettingsOpen()) closeSettingsModal();
    clothingShopModal.close();
    giftPicker.close();
    backpackModal.toggleTab('backpack');
  });

  equipmentBtn.addEventListener('click', () => {
    if (isSettingsOpen()) closeSettingsModal();
    clothingShopModal.close();
    giftPicker.close();
    backpackModal.toggleTab('equipment');
  });

  function getStationedClothingSeller(): RabbitActor | null {
    const active = rabbits[activeIndex];
    return (
      rabbits.find((r) => r !== active && r.clothingStallState === 'selling') ?? null
    );
  }

  function updateClothingStallHudText(): void {
    const tr = t();
    clothingStallBuyBtn.textContent = tr.clothingStall.promptBuy;
    const seller = activeClothingStallSeller ?? getStationedClothingSeller();
    if (seller) {
      const sellerName = tr.rabbitNames[seller.doll.config.id] ?? seller.doll.config.name;
      clothingStallStatusEl.textContent = `${sellerName} ${tr.clothingStall.staffingSuffix}`;
    } else {
      clothingStallStatusEl.textContent = '';
    }
    clothingShopModal.refresh();
  }

  const clothingShopModal = new ClothingShopModal(inventory, {
    getContext: () => {
      const seller = activeClothingStallSeller ?? getStationedClothingSeller();
      if (!seller) return null;
      const buyer = rabbits[activeIndex];
      const tr = t();
      return {
        buyerId: buyer.doll.config.id,
        buyerName: tr.rabbitNames[buyer.doll.config.id] ?? buyer.doll.config.name,
        sellerId: seller.doll.config.id,
        sellerName: tr.rabbitNames[seller.doll.config.id] ?? seller.doll.config.name,
        sellerSwatchColor: seller.doll.config.furColor,
      };
    },
    onBuyOutfit: (buyerId, sellerId, itemId, equipImmediately) => {
      if (!inventory.addItem(buyerId, itemId, 1)) return;
      sfxSystem.playUiChime();
      if (equipImmediately) {
        inventory.equipItem(buyerId, itemId);
      }
      const buyer = rabbits.find((r) => r.doll.config.id === buyerId);
      const seller = rabbits.find((r) => r.doll.config.id === sellerId);
      const locale = getLocale();
      const cs = t().clothingStall;
      const itemName = getItemName(itemId, locale);
      if (buyer) {
        if (buyer.isGrounded) {
          buyer.verticalVelocity = 3.2;
          buyer.isGrounded = false;
        }
        const happyLine =
          cs.buyerHappyLines[Math.floor(Math.random() * cs.buyerHappyLines.length)];
        buyer.dialogueCloud.showTemporaryLine(happyLine.replace('{name}', itemName), 4.0);
      }
      if (seller && seller.clothingStallState === 'selling') {
        seller.clothingStallTimer = Math.max(seller.clothingStallTimer, 10.0);
        const thanksLine =
          cs.sellerThanksLines[Math.floor(Math.random() * cs.sellerThanksLines.length)];
        seller.dialogueCloud.showTemporaryLine(thanksLine, 4.0);
      }
    },
    onEquipOwned: (buyerId, itemId) => {
      if (!inventory.equipItem(buyerId, itemId)) return;
      sfxSystem.playUiChime();
      const buyer = rabbits.find((r) => r.doll.config.id === buyerId);
      if (buyer && buyer.isGrounded) {
        buyer.verticalVelocity = 3.0;
        buyer.isGrounded = false;
      }
    },
    onOpenChange: (isOpen) => {
      if (!isOpen) {
        for (const r of rabbits) {
          if (r.clothingStallServingPlayer) {
            r.clothingStallServingPlayer = false;
            r.clothingStallTimer = Math.max(r.clothingStallTimer, 6.0);
          }
        }
      }
    },
  });

  function openClothingShop(): void {
    const seller = getStationedClothingSeller();
    if (!nearClothingStall || !seller) return;
    activeClothingStallSeller = seller;
    seller.clothingStallServingPlayer = true;
    seller.clothingStallTimer = Math.max(seller.clothingStallTimer, 6.0);
    stopRoasting();
    stopFishing();
    stopMulledWine();
    if (isSettingsOpen()) closeSettingsModal();
    backpackModal.close();
    giftPicker.close();
    rabbits[activeIndex].velocity.set(0, 0, 0);
    clothingShopModal.openShop();
    sfxSystem.playUiOpen();
  }

  clothingStallBuyBtn.addEventListener('click', openClothingShop);

  function updateSettingsHud(): void {
    const tr = t();
    settingsBtnLabelEl.textContent = tr.settings.btnLabel;
    settingsBtn.setAttribute('aria-label', tr.settings.btnLabel);
    settingsBtn.title = tr.settings.btnLabel;
    settingsTitleEl.textContent = tr.settings.title;

    const settingsTabLabelMap: Record<SettingsTabId, string> = {
      display: tr.settings.tabDisplay,
      audio: tr.settings.tabAudio,
      controls: tr.settings.tabControls,
      data: tr.settings.tabData,
    };
    for (const btn of settingsTabButtons) {
      const tabId = btn.dataset.settingsTab as SettingsTabId | undefined;
      if (!tabId) continue;
      btn.textContent = settingsTabLabelMap[tabId];
      const isSelected = tabId === activeSettingsTab;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    }
    for (const panel of settingsTabPanels) {
      const panelId = panel.dataset.settingsPanel as SettingsTabId | undefined;
      if (!panelId) continue;
      panel.classList.toggle('hidden', panelId !== activeSettingsTab);
    }

    settingsTimeLabelEl.textContent = tr.settings.timeLabel;

    const labelMap: Record<TimeOfDayMode, string> = {
      auto: tr.settings.auto,
      morning: tr.settings.morning,
      afternoon: tr.settings.afternoon,
      dusk: tr.settings.dusk,
      night: tr.settings.night,
    };
    for (const btn of timeOptionButtons) {
      const mode = btn.dataset.timeMode as TimeOfDayMode | undefined;
      if (!mode) continue;
      btn.textContent = labelMap[mode];
      const isSelected = mode === timeOfDayMode;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    }
    settingsTimeHintEl.textContent =
      timeOfDayMode === 'auto' ? `${tr.settings.autoHintPrefix}${labelMap[activeTimeOfDay]}` : '';

    settingsQualityLabelEl.textContent = tr.settings.qualityLabel;
    const qualityLabelMap: Record<QualityPreset, string> = {
      low: tr.settings.qualityLow,
      medium: tr.settings.qualityMedium,
      high: tr.settings.qualityHigh,
    };
    const qualityHintMap: Record<QualityPreset, string> = {
      low: tr.settings.qualityHintLow,
      medium: tr.settings.qualityHintMedium,
      high: tr.settings.qualityHintHigh,
    };
    for (const btn of qualityOptionButtons) {
      const preset = btn.dataset.qualityPreset as QualityPreset | undefined;
      if (!preset) continue;
      btn.textContent = qualityLabelMap[preset];
      const isSelected = preset === qualityPreset;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    }
    settingsQualityHintEl.textContent = qualityHintMap[qualityPreset];

    settingsBgmLabelEl.textContent = tr.settings.bgmLabel;
    const bgmEnabled = bgmSystem.isEnabled();
    const bgmPct = Math.round(bgmSystem.getVolume() * 100);
    bgmToggleBtn.textContent = bgmEnabled ? tr.settings.bgmOn : tr.settings.bgmOff;
    bgmToggleBtn.classList.toggle('active', bgmEnabled);
    bgmToggleBtn.setAttribute('aria-pressed', String(bgmEnabled));
    bgmVolumeSlider.value = String(bgmPct);
    bgmVolumeSlider.style.setProperty('--slider-pct', `${bgmPct}%`);
    bgmVolumeSlider.setAttribute('aria-label', tr.settings.bgmVolumeLabel);
    bgmVolumeValueEl.textContent = `${bgmPct}%`;
    bgmVolumeRowEl.classList.toggle('is-dimmed', !bgmEnabled);

    const voiceTtsEnabled = voiceTtsSystem.isEnabled();
    const voiceTtsPct = Math.round(voiceTtsSystem.getVolume() * 100);
    voiceTtsToggleBtn.textContent = voiceTtsEnabled
      ? tr.settings.voiceTtsOn
      : tr.settings.voiceTtsOff;
    voiceTtsToggleBtn.classList.toggle('active', voiceTtsEnabled);
    voiceTtsToggleBtn.setAttribute('aria-pressed', String(voiceTtsEnabled));
    voiceTtsVolumeSlider.value = String(voiceTtsPct);
    voiceTtsVolumeSlider.style.setProperty('--slider-pct', `${voiceTtsPct}%`);
    voiceTtsVolumeSlider.setAttribute('aria-label', tr.settings.voiceTtsVolumeLabel);
    voiceTtsVolumeValueEl.textContent = `${voiceTtsPct}%`;
    voiceTtsVolumeRowEl.classList.toggle('is-dimmed', !voiceTtsEnabled);

    const sfxEnabled = vehicleAudioSystem.isEnabled();
    const sfxPct = Math.round(vehicleAudioSystem.getVolume() * 100);
    sfxToggleBtn.textContent = sfxEnabled ? tr.settings.sfxOn : tr.settings.sfxOff;
    sfxToggleBtn.classList.toggle('active', sfxEnabled);
    sfxToggleBtn.setAttribute('aria-pressed', String(sfxEnabled));
    sfxVolumeSlider.value = String(sfxPct);
    sfxVolumeSlider.style.setProperty('--slider-pct', `${sfxPct}%`);
    sfxVolumeSlider.setAttribute('aria-label', tr.settings.sfxVolumeLabel);
    sfxVolumeValueEl.textContent = `${sfxPct}%`;
    sfxVolumeRowEl.classList.toggle('is-dimmed', !sfxEnabled);

    settingsActionPadLabelEl.textContent = tr.settings.actionPadLabel;
    actionPadResetBtn.textContent = tr.settings.actionPadReset;
    actionPadVisibleBtn.textContent = actionPadVisible
      ? tr.settings.actionPadShowOn
      : tr.settings.actionPadShowOff;
    actionPadVisibleBtn.classList.toggle('active', actionPadVisible);
    actionPadVisibleBtn.setAttribute('aria-pressed', String(actionPadVisible));
    actionPadSlotListEl.classList.toggle('is-dimmed', !actionPadVisible);
    settingsActionPadHintEl.textContent = tr.settings.actionPadHint;
    settingsResetAllLabelEl.textContent = tr.settings.resetAllLabel;
    settingsResetAllBtn.textContent = tr.settings.resetAllBtn;
    settingsResetConfirmTextEl.textContent = tr.settings.resetAllConfirmText;
    settingsResetConfirmBtn.textContent = tr.settings.resetAllConfirmBtn;
    settingsResetCancelBtn.textContent = tr.settings.resetAllCancelBtn;
    settingsResetAllHintEl.textContent = tr.settings.resetAllHint;

    const slotLabelMap: Record<ActionPadSlotId, string> = {
      main: tr.settings.actionSlotMain,
      toe1: tr.settings.actionSlotToe1,
      toe2: tr.settings.actionSlotToe2,
      toe3: tr.settings.actionSlotToe3,
    };
    const actionOptionMap: Record<SelfActionId, string> = {
      hop: tr.settings.actionOptionHop,
      sprint: tr.settings.actionOptionSprint,
      fly: tr.settings.actionOptionFly,
      kungfu: tr.settings.actionOptionKungfu,
      shove: tr.settings.actionOptionShove,
    };
    for (const slotId of ACTION_PAD_SLOTS) {
      actionSlotLabelEls[slotId].textContent = slotLabelMap[slotId];
      const selectEl = actionSlotSelects[slotId];
      selectEl.innerHTML = '';
      for (const act of ALL_SELF_ACTIONS) {
        const opt = document.createElement('option');
        opt.value = act;
        opt.textContent = actionOptionMap[act];
        selectEl.appendChild(opt);
      }
      selectEl.value = actionPadConfig[slotId];
    }

    const open = isSettingsOpen();
    settingsBtn.classList.toggle('active', open);
    settingsBtn.setAttribute('aria-expanded', String(open));
  }

  function applyQualityPreset(preset: QualityPreset): void {
    qualityPreset = preset;
    const cfg = getQualityConfig(preset);
    const nextShadowType = cfg.softShadows ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    const shadowModeChanged =
      renderer.shadowMap.enabled !== cfg.shadowsEnabled ||
      renderer.shadowMap.type !== nextShadowType;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, cfg.maxPixelRatio));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = cfg.shadowsEnabled;
    renderer.shadowMap.type = nextShadowType;
    sunLight.castShadow = cfg.shadowsEnabled && !isIndoors;
    outdoorFog.near = cfg.fogNear;
    outdoorFog.far = cfg.fogFar;
    if (
      sunLight.shadow.mapSize.x !== cfg.shadowMapSize ||
      sunLight.shadow.mapSize.y !== cfg.shadowMapSize
    ) {
      sunLight.shadow.mapSize.set(cfg.shadowMapSize, cfg.shadowMapSize);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
    if (shadowModeChanged) {
      renderer.shadowMap.needsUpdate = true;
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mat = (obj as THREE.Mesh).material;
          if (Array.isArray(mat)) {
            for (const m of mat) m.needsUpdate = true;
          } else if (mat) {
            mat.needsUpdate = true;
          }
        }
      });
    }
    village.setMaxLampLights(cfg.maxLampLights);

    try {
      window.localStorage.setItem(QUALITY_STORAGE_KEY, preset);
    } catch {
      // ignore storage errors
    }
    updateSettingsHud();
  }

  function setResetAllConfirmOpen(open: boolean): void {
    settingsResetConfirmEl.classList.toggle('hidden', !open);
    settingsResetAllBtn.classList.toggle('hidden', open);
  }

  function clearAllCookiesAndStorage(): void {
    try {
      const cookies = document.cookie ? document.cookie.split(';') : [];
      const hostParts = window.location.hostname.split('.');
      const pathParts = window.location.pathname.split('/').filter(Boolean);
      const paths = ['/'];
      let currentPath = '';
      for (const segment of pathParts) {
        currentPath += `/${segment}`;
        paths.push(currentPath);
      }
      const domains: Array<string | null> = [null];
      if (window.location.hostname) {
        domains.push(window.location.hostname);
        for (let i = 0; i < hostParts.length - 1; i++) {
          domains.push(`.${hostParts.slice(i).join('.')}`);
        }
      }
      for (const rawCookie of cookies) {
        const eqIdx = rawCookie.indexOf('=');
        const name = (eqIdx >= 0 ? rawCookie.slice(0, eqIdx) : rawCookie).trim();
        if (!name) continue;
        for (const path of paths) {
          for (const domain of domains) {
            const domainAttr = domain ? `; domain=${domain}` : '';
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=${path}${domainAttr}`;
          }
        }
      }
    } catch {
      // ignore cookie errors
    }
    try {
      window.localStorage.clear();
    } catch {
      // ignore storage errors
    }
    try {
      window.sessionStorage.clear();
    } catch {
      // ignore storage errors
    }
  }

  function openSettingsModal(): void {
    closeGiftPicker();
    setResetAllConfirmOpen(false);
    settingsModalEl.classList.remove('hidden');
    updateSettingsHud();
  }

  function closeSettingsModal(): void {
    setResetAllConfirmOpen(false);
    settingsModalEl.classList.add('hidden');
    updateSettingsHud();
  }

  function setTimeOfDayMode(mode: TimeOfDayMode): void {
    timeOfDayMode = mode;
    activeTimeOfDay = mode === 'auto' ? getComputerTimeOfDay() : mode;
    try {
      window.localStorage.setItem(TIME_MODE_STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }
    updateSettingsHud();
  }

  settingsBtn.addEventListener('click', () => {
    if (isSettingsOpen()) {
      closeSettingsModal();
    } else {
      openSettingsModal();
    }
  });
  settingsCloseBtn.addEventListener('click', () => closeSettingsModal());
  settingsModalEl.addEventListener('click', (e) => {
    if (e.target === settingsModalEl) {
      closeSettingsModal();
    }
  });
  for (const btn of timeOptionButtons) {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.timeMode as TimeOfDayMode | undefined;
      if (mode) {
        setTimeOfDayMode(mode);
      }
    });
  }
  for (const btn of qualityOptionButtons) {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.qualityPreset as QualityPreset | undefined;
      if (preset) {
        applyQualityPreset(preset);
      }
    });
  }
  for (const btn of settingsTabButtons) {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.settingsTab as SettingsTabId | undefined;
      if (!tabId || tabId === activeSettingsTab) return;
      activeSettingsTab = tabId;
      if (tabId !== 'data') {
        setResetAllConfirmOpen(false);
      }
      sfxSystem.playUiClick();
      updateSettingsHud();
    });
  }
  bgmToggleBtn.addEventListener('click', () => {
    bgmSystem.toggle();
    updateSettingsHud();
  });
  bgmVolumeSlider.addEventListener('input', () => {
    const vol = Number(bgmVolumeSlider.value) / 100;
    if (vol > 0 && !bgmSystem.isEnabled()) {
      bgmSystem.setEnabled(true);
    }
    bgmSystem.setVolume(vol);
    updateSettingsHud();
  });
  voiceTtsToggleBtn.addEventListener('click', () => {
    voiceTtsSystem.toggle();
    updateSettingsHud();
  });
  voiceTtsVolumeSlider.addEventListener('input', () => {
    const vol = Number(voiceTtsVolumeSlider.value) / 100;
    if (vol > 0 && !voiceTtsSystem.isEnabled()) {
      voiceTtsSystem.setEnabled(true);
    }
    voiceTtsSystem.setVolume(vol);
    updateSettingsHud();
  });
  sfxToggleBtn.addEventListener('click', () => {
    vehicleAudioSystem.toggle();
    updateSettingsHud();
  });
  sfxVolumeSlider.addEventListener('input', () => {
    const vol = Number(sfxVolumeSlider.value) / 100;
    if (vol > 0 && !vehicleAudioSystem.isEnabled()) {
      vehicleAudioSystem.setEnabled(true);
    }
    vehicleAudioSystem.setVolume(vol);
    updateSettingsHud();
  });
  sfxVolumeSlider.addEventListener('change', () => {
    if (vehicleAudioSystem.isEnabled() && vehicleAudioSystem.getVolume() > 0) {
      sfxSystem.playUiClick();
    }
  });

  // --- Customizable 4-Button Bunny Paw Action Pad ---
  const ACTION_PAD_SLOTS_STORAGE_KEY = 'rabbit-kingdom:action-pad-slots';
  const ACTION_PAD_VISIBLE_STORAGE_KEY = 'rabbit-kingdom:action-pad-visible';

  function loadActionPadConfig(): ActionPadConfig {
    try {
      const raw = window.localStorage.getItem(ACTION_PAD_SLOTS_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_ACTION_PAD_CONFIG };
      const parsed = JSON.parse(raw) as Partial<Record<ActionPadSlotId, unknown>>;
      const validSet = new Set<string>(ALL_SELF_ACTIONS);
      const next: ActionPadConfig = { ...DEFAULT_ACTION_PAD_CONFIG };
      const used = new Set<SelfActionId>();
      for (const slotId of ACTION_PAD_SLOTS) {
        const val = parsed[slotId];
        if (typeof val === 'string' && validSet.has(val) && !used.has(val as SelfActionId)) {
          next[slotId] = val as SelfActionId;
          used.add(val as SelfActionId);
        } else {
          return { ...DEFAULT_ACTION_PAD_CONFIG };
        }
      }
      return next;
    } catch {
      return { ...DEFAULT_ACTION_PAD_CONFIG };
    }
  }

  function loadActionPadVisible(): boolean {
    try {
      const raw = window.localStorage.getItem(ACTION_PAD_VISIBLE_STORAGE_KEY);
      if (raw === '0') return false;
      return true;
    } catch {
      return true;
    }
  }

  let actionPadConfig: ActionPadConfig = loadActionPadConfig();
  let actionPadVisible = loadActionPadVisible();

  function applyActionPadConfig(next: ActionPadConfig): void {
    actionPadConfig = { ...next };
    mobileControls.setActionConfig(actionPadConfig);
    try {
      window.localStorage.setItem(ACTION_PAD_SLOTS_STORAGE_KEY, JSON.stringify(actionPadConfig));
    } catch {
      // ignore storage errors
    }
    updateSettingsHud();
  }

  function setActionPadVisible(visible: boolean): void {
    actionPadVisible = visible;
    mobileControls.setPadVisible(visible);
    try {
      window.localStorage.setItem(ACTION_PAD_VISIBLE_STORAGE_KEY, visible ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    syncHudLayoutMetrics();
    updateSettingsHud();
  }

  function assignActionPadSlot(slotId: ActionPadSlotId, nextAction: SelfActionId): void {
    const prevAction = actionPadConfig[slotId];
    if (prevAction === nextAction) return;
    const next: ActionPadConfig = { ...actionPadConfig };
    // Auto-swap if another slot already uses this action
    for (const otherSlot of ACTION_PAD_SLOTS) {
      if (otherSlot !== slotId && next[otherSlot] === nextAction) {
        next[otherSlot] = prevAction;
        break;
      }
    }
    next[slotId] = nextAction;
    applyActionPadConfig(next);
  }

  actionPadVisibleBtn.addEventListener('click', () => {
    setActionPadVisible(!actionPadVisible);
  });

  actionPadResetBtn.addEventListener('click', () => {
    applyActionPadConfig({ ...DEFAULT_ACTION_PAD_CONFIG });
  });

  settingsResetAllBtn.addEventListener('click', () => {
    setResetAllConfirmOpen(true);
  });

  settingsResetCancelBtn.addEventListener('click', () => {
    setResetAllConfirmOpen(false);
  });

  settingsResetConfirmBtn.addEventListener('click', () => {
    clearAllCookiesAndStorage();
    window.location.reload();
  });

  for (const slotId of ACTION_PAD_SLOTS) {
    actionSlotSelects[slotId].addEventListener('change', () => {
      const val = actionSlotSelects[slotId].value as SelfActionId;
      if (ALL_SELF_ACTIONS.includes(val)) {
        assignActionPadSlot(slotId, val);
      }
    });
  }

  mobileControls.setActionConfig(actionPadConfig);
  mobileControls.setPadVisible(actionPadVisible);

  function applyLocale(locale: Locale): void {
    setLocale(locale);
    const tr = t();
    document.documentElement.lang = locale;
    document.title = tr.pageTitle;
    titleEl.textContent = tr.appTitle;
    subtitleEl.textContent = tr.appSubtitle;
    ctrlSprintEl.textContent = tr.controls.sprint;
    ctrlHopEl.textContent = tr.controls.hop;
    ctrlFlyEl.textContent = tr.controls.fly;
    ctrlKungfuEl.textContent = tr.controls.kungfu;
    ctrlOrbitEl.textContent = tr.controls.orbit;
    ctrlZoomEl.textContent = tr.controls.zoom;
    if (desktopZoomBarEl) {
      desktopZoomBarEl.setAttribute('aria-label', tr.controls.zoom);
    }
    if (zoomTrackEl) {
      zoomTrackEl.setAttribute('aria-label', tr.controls.zoom);
    }
    if (zoomInBtn) {
      zoomInBtn.setAttribute('aria-label', tr.controls.zoomIn);
      zoomInBtn.title = tr.controls.zoomIn;
    }
    if (zoomOutBtn) {
      zoomOutBtn.setAttribute('aria-label', tr.controls.zoomOut);
      zoomOutBtn.title = tr.controls.zoomOut;
    }
    updateLockBackHud();
    mobileControls.setLabels(tr.mobile);

    langZhBtn.classList.toggle('active', locale === 'zh-TW');
    langEnBtn.classList.toggle('active', locale === 'en');

    rabbits.forEach((actor, idx) => {
      const localizedName = tr.rabbitNames[actor.doll.config.id] ?? actor.doll.config.name;
      if (pillNameEls[idx]) {
        pillNameEls[idx].textContent = localizedName;
      }
      actor.dialogueCloud.refreshLocale();
    });
    updateBbqHudText();
    updateMulledWineHudText();
    updatePondHudText();
    updateSpinnerHudText();
    updateSwingHudText();
    updateSeesawHudText();
    updatePlazaBenchHudText();
    updateAuroraBedHudText();
    updateCarHudText();
    updateBikeHudText();
    updateBoatHudText();
    updateBusHudText();
    updateFerrisHudText();
    updateBalloonHudText();
    updateDojoRaidHudText();
    updateBandShowHudText();
    if (dojoRaidEvent.isActive()) {
      syncDojoRaidOverlay();
    }
    if (ferrisProposal.phase === 'intro') {
      renderProposalIntroLine(true);
    }
    updateCottageHudText();
    updateTalkHudText();
    updatePhotoHudText();
    updateSettingsHud();
    updateInventoryHud();
    updateClothingStallHudText();
    backpackModal.refresh();
    giftPicker.refresh();
    dialogueBox.refreshLocale();
    dialogueLog.refreshLocale();
  }

  langZhBtn.addEventListener('click', () => applyLocale('zh-TW'));
  langEnBtn.addEventListener('click', () => applyLocale('en'));

  applyLocale(getLocale());
  selectRabbit(0);

  playerController.setInputGate(
    () =>
      !boats.rowing &&
      !dialogueBox.isOpen() &&
      !isPolaroidOpen() &&
      !isSettingsOpen() &&
      !clothingShopModal.isOpen() &&
      !isWeddingPhotoActive &&
      !isPlayerInProposalGroundWait() &&
      !isSleeping &&
      !isRunningTreadmill &&
      !isDriving &&
      !isBiking &&
      playerBusRole === 'none' &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      playerSpinnerSeatIndex === -1 &&
      playerSwingSeatIndex === -1 &&
      playerSeesawSeatIndex === -1 &&
      playerPlazaBenchSeatIndex === -1 &&
      !isPlayerOnFerrisWheel() &&
      playerSpinnerKnockedTimer <= 0
  );

  followCamera.setKeyboardOrbitGate(
    () =>
      !isLockBackMode &&
      !dialogueBox.isOpen() &&
      !isPolaroidOpen() &&
      !isSettingsOpen() &&
      !isWeddingPhotoActive
  );

  // Desktop vertical zoom bar (left side) synced two-way with OrbitFollowCamera
  if (desktopZoomBarEl && zoomTrackEl && zoomFillEl && zoomThumbEl) {
    const updateZoomBarUi = (normalized: number): void => {
      const pct = Math.round(normalized * 100);
      const pctStr = `${(normalized * 100).toFixed(2)}%`;
      zoomFillEl.style.height = pctStr;
      zoomThumbEl.style.bottom = pctStr;
      zoomTrackEl.setAttribute('aria-valuenow', String(pct));
    };

    followCamera.setOnZoomChange(updateZoomBarUi);

    const setZoomFromClientY = (clientY: number): void => {
      const rect = zoomTrackEl.getBoundingClientRect();
      if (rect.height <= 0) return;
      const normalized = 1 - (clientY - rect.top) / rect.height;
      followCamera.setZoomNormalized(normalized);
    };

    let activeZoomPointerId: number | null = null;

    zoomTrackEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      activeZoomPointerId = e.pointerId;
      zoomTrackEl.classList.add('dragging');
      zoomTrackEl.setPointerCapture(e.pointerId);
      setZoomFromClientY(e.clientY);
    });

    zoomTrackEl.addEventListener('pointermove', (e) => {
      if (activeZoomPointerId !== e.pointerId) return;
      e.stopPropagation();
      setZoomFromClientY(e.clientY);
    });

    const endZoomDrag = (e: PointerEvent): void => {
      if (activeZoomPointerId !== e.pointerId) return;
      activeZoomPointerId = null;
      zoomTrackEl.classList.remove('dragging');
      if (zoomTrackEl.hasPointerCapture(e.pointerId)) {
        zoomTrackEl.releasePointerCapture(e.pointerId);
      }
    };

    zoomTrackEl.addEventListener('pointerup', endZoomDrag);
    zoomTrackEl.addEventListener('pointercancel', endZoomDrag);

    zoomTrackEl.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowUp' || e.code === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        followCamera.adjustZoom(0.08);
      } else if (e.code === 'ArrowDown' || e.code === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        followCamera.adjustZoom(-0.08);
      }
    });

    desktopZoomBarEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });

    desktopZoomBarEl.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        followCamera.adjustZoom(-Math.sign(e.deltaY) * 0.08);
      },
      { passive: false }
    );

    zoomInBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      followCamera.adjustZoom(0.14);
    });

    zoomOutBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      followCamera.adjustZoom(-0.14);
    });
  }

  // Number keys 1-9 and 0 (for #10) to quick-switch rabbit dolls; E to BBQ/Photo; R to swap food; T to talk; Q to switch to nearby rabbit
  window.addEventListener('keydown', (e) => {
    if (isLockBackMode) {
      followCamera.clearFreeLook();
    }
    if (isPolaroidOpen()) {
      if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        closePolaroidModal();
      }
      return;
    }

    if (isSettingsOpen()) {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeSettingsModal();
      }
      return;
    }

    if (backpackModal.isOpen()) {
      if (e.code === 'Escape') {
        e.preventDefault();
        backpackModal.close();
      } else if (e.code === 'KeyI' && !e.repeat) {
        e.preventDefault();
        backpackModal.toggleTab('backpack');
      } else if (e.code === 'KeyC' && !e.repeat) {
        e.preventDefault();
        backpackModal.toggleTab('equipment');
      }
      return;
    }

    if (mathQuizModal.isOpen()) {
      if (e.code === 'Escape') {
        e.preventDefault();
        mathQuizModal.close();
      }
      return;
    }

    if (clothingShopModal.isOpen()) {
      if (e.code === 'Escape') {
        e.preventDefault();
        clothingShopModal.close();
      }
      return;
    }

    if (dojoRaidEvent.isActive()) {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeDojoRaid();
      } else if (
        !e.repeat &&
        (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')
      ) {
        e.preventDefault();
        advanceDojoRaid();
      }
      return;
    }

    if (isProposalCinematicActive()) {
      if (e.code === 'Escape') {
        e.preventDefault();
        finishProposalIntro();
      } else if (
        !e.repeat &&
        (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE' || e.code === 'KeyM')
      ) {
        e.preventDefault();
        advanceProposalIntro();
      }
      return;
    }

    if (ferrisProposal.phase === 'calling' && e.code === 'Escape' && !e.repeat) {
      e.preventDefault();
      cancelFerrisProposal(false);
      return;
    }

    if (dialogueBox.isOpen()) {
      if (e.code === 'Escape') {
        e.preventDefault();
        dialogueBox.close();
      } else if (
        !e.repeat &&
        (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyT' || e.code === 'KeyE')
      ) {
        e.preventDefault();
        dialogueBox.advance();
      }
      return;
    }

    if (giftPicker.isOpen()) {
      if (e.code === 'Escape' || (e.code === 'KeyG' && !e.repeat)) {
        e.preventDefault();
        giftPicker.close();
      }
      return;
    }

    if (isWeddingPhotoActive) {
      if (e.code === 'Escape' || (e.code === 'KeyE' && !e.repeat)) {
        e.preventDefault();
        exitWeddingPhoto();
      } else if (e.code === 'KeyG' && !e.repeat) {
        e.preventDefault();
        inviteMoreBunniesToPhoto();
      } else if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        snapWeddingPhoto();
      }
      return;
    }

    if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      if (idx < rabbits.length) {
        selectRabbit(idx);
      }
    } else if (e.key === '0' && rabbits.length >= 10) {
      selectRabbit(9);
    } else if (e.code === 'KeyT' && !e.repeat) {
      startTalkingToNearest();
    } else if (e.code === 'KeyY' && !e.repeat) {
      visitCurrentRabbitHome();
    } else if (e.code === 'KeyF' && !e.repeat) {
      handleGatheringSecondaryAction();
    } else if (e.code === 'KeyQ' && !e.repeat) {
      switchToNearestRabbit();
    } else if (e.code === 'KeyE' && !e.repeat) {
      if (boats.rowing || nearBoat) {
        toggleBoat();
      } else if (
        isIndoors ||
        (!isDriving &&
          !isBiking &&
          playerBusRole === 'none' &&
          !nearCar &&
          !nearBike &&
          !nearBus &&
          !nearBbq &&
          nearDoor)
      ) {
        handleCottageAction();
      } else if (playerBusRole !== 'none' || nearBus) {
        toggleBus();
      } else if (isDriving || nearCar) {
        toggleCar();
      } else if (isBiking || nearBike) {
        toggleBike();
      } else if (nearBbq || isRoasting) {
        toggleRoasting();
      } else if (nearMulledWineStall || playerMulledWineState !== 'none') {
        toggleMulledWine();
      } else if (nearClothingStall) {
        openClothingShop();
      } else if (nearNightMarketDart || nearNightMarketBoba || nearSnowPiano || nearIceCreamTruck) {
        triggerNightMarketAction();
      } else if (playerSpinnerSeatIndex >= 0 || nearSpinner) {
        toggleSpinner();
      } else if (playerSwingSeatIndex >= 0 || nearSitSwingIndex >= 0 || nearPushSwingIndex >= 0) {
        toggleSwing();
      } else if (playerSeesawSeatIndex >= 0 || nearSitSeesawIndex >= 0) {
        toggleSeesaw();
      } else if (playerPlazaBenchSeatIndex >= 0 || nearPlazaBench) {
        togglePlazaBench();
      } else if (playerAuroraBedIndex >= 0 || nearAuroraBedIndex >= 0) {
        toggleAuroraBed();
      } else if (isPlayerOnFerrisWheel() || nearFerrisWheel) {
        toggleFerrisWheel();
      } else if (isPlayerOnHotAirBalloon() || nearBalloonField) {
        toggleHotAirBalloon();
      } else if (nearBoxingRingRaid) {
        startDojoRaid();
      } else if (nearWeddingPhoto) {
        enterWeddingPhoto();
      } else if (nearTalkFounder || nearTalkRabbit || nearTalkLeung) {
        startTalkingToNearest();
      }
    } else if (e.code === 'KeyG' && !e.repeat) {
      if (nearTalkRabbit && canPlayerStartTalk()) {
        startGiftingTo(nearTalkRabbit);
      } else if (playerBusRole !== 'none') {
        boardNearbyBunniesOntoBus(4);
      } else if (playerSpinnerSeatIndex >= 0 || nearSpinner) {
        inviteBunnyToSpinner();
      } else if (playerSwingSeatIndex >= 0 || nearSitSwingIndex >= 0 || nearPushSwingIndex >= 0) {
        inviteBunnyToSwing();
      } else if (playerSeesawSeatIndex >= 0 || nearSitSeesawIndex >= 0) {
        inviteBunnyToSeesaw();
      } else if (playerPlazaBenchSeatIndex >= 0 || nearPlazaBench) {
        inviteBunnyToPlazaBench();
      } else if (isRoasting && roastReadyShown && playerBbqEatTimer <= 0) {
        eatBbqFoodNow();
      } else if (nearMulledWineStall || playerMulledWineState !== 'none') {
        inviteBunnyToMulledWine();
      } else if (isPlayerOnFerrisWheel() || nearFerrisWheel) {
        callAllRabbitsToFerrisWheel();
      } else if (isPlayerOnHotAirBalloon() || nearBalloonField) {
        callRabbitsToBalloons();
      }
    } else if (e.code === 'KeyN' && !e.repeat) {
      if (isPlayerOnFerrisWheel() || nearFerrisWheel) {
        callOneRabbitToFerrisWheel();
      }
    } else if (e.code === 'KeyJ' && !e.repeat) {
      if (isPlayerOnFerrisWheel() || nearFerrisWheel) {
        callPairRabbitsToFerrisWheel();
      }
    } else if (e.code === 'KeyR' && !e.repeat) {
      if (playerBusRole !== 'none' || nearBus) {
        handleBusPassengerBtn();
      } else if (nearBbq) {
        swapBbqFood();
      } else if (playerSpinnerSeatIndex >= 0 || nearSpinner) {
        boostSpinner(2.5);
        isSpinKeyHeld = true;
      } else if (nearPushSwingIndex >= 0) {
        pushSwing(nearPushSwingIndex);
      } else if (playerSeesawSeatIndex >= 0) {
        pumpSeesaw();
      } else if (isPlayerOnFerrisWheel() || nearFerrisWheel) {
        cycleFerrisSpeed();
      } else if (isPlayerOnHotAirBalloon() || nearBalloonField) {
        toggleBalloonFlight();
      }
    } else if (e.code === 'Space' && !e.repeat && playerSeesawSeatIndex >= 0) {
      e.preventDefault();
      pumpSeesaw();
    } else if (e.code === 'KeyL' && !e.repeat) {
      if (isPlayerOnHotAirBalloon()) {
        toggleBalloonCinemaCam();
      }
    } else if (e.code === 'KeyM' && !e.repeat) {
      if (
        !isPlayerOnFerrisWheel() &&
        nearFerrisWheel &&
        rabbits[activeIndex].doll.config.id === 'heartie'
      ) {
        startFerrisProposal();
      }
    } else if (e.code === 'KeyP' && !e.repeat) {
      triggerPlayerShove();
    } else if (e.code === 'Escape' && !e.repeat && playerGymDummyIndex >= 0) {
      stopGymTraining();
    } else if (e.code === 'KeyK' && !e.repeat) {
      if (isIndoors && currentIndoorKind === 'gym') {
        if (playerGymDummyIndex >= 0) {
          gymInterior.triggerDummyHit(playerGymDummyIndex, 'kick', 1.2);
          playerGymCombo += 1;
          updateCottageHudText();
        } else if (nearGymDummyIndex >= 0) {
          gymInterior.triggerDummyHit(nearGymDummyIndex, 'kick', 1.15);
        }
      } else if (tryBotherFounderWithHands()) {
        // Bother 王柏然 with hands in place & cancel any PlayerController flying kick!
      } else if (isIndoors && currentIndoorKind === 'cottage') {
        playerController.cancelKungFu();
      }
    } else if (e.code === 'Escape' && !e.repeat && playerPlazaBenchSeatIndex >= 0) {
      exitPlazaBench(true);
    } else if (e.code === 'Escape' && !e.repeat && playerAuroraBedIndex >= 0) {
      exitAuroraBed(true);
    } else if (e.code === 'Escape' && !e.repeat && isFishing) {
      stopFishing();
    } else if (e.code === 'KeyH' && !e.repeat) {
      toggleFishing();
    } else if (e.code === 'KeyB' && !e.repeat) {
      if (nearBandShowStage) {
        toggleBandShow();
      } else {
        triggerFeedDuck();
      }
    } else if (e.code === 'KeyV' && !e.repeat) {
      setLockBackMode(!isLockBackMode);
    } else if (e.code === 'KeyI' && !e.repeat) {
      e.preventDefault();
      backpackModal.toggleTab('backpack');
    } else if (e.code === 'KeyC' && !e.repeat) {
      e.preventDefault();
      backpackModal.toggleTab('equipment');
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyR') {
      isSpinKeyHeld = false;
    }
  });
  window.addEventListener('blur', () => {
    isSpinKeyHeld = false;
  });

  // --- Click any rabbit in 3D to start talking ---
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const rabbitRoots = rabbits.map((r) => r.doll.root);

  function pickRabbitAtEvent(e: MouseEvent | PointerEvent): number {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const visibleRoots = rabbitRoots.filter((root) => root.visible);
    const hits = raycaster.intersectObjects(visibleRoots, true);
    if (hits.length === 0) return -1;
    const hitId = hits[0].object.userData.rabbitId as string | undefined;
    if (!hitId) return -1;
    return rabbits.findIndex((r) => r.doll.config.id === hitId);
  }

  canvas.addEventListener('click', (e) => {
    if (dialogueBox.isOpen() || isGiftPickerOpen() || isWeddingPhotoActive || isPolaroidOpen() || isSettingsOpen()) return;
    if (!followCamera.wasClick()) return;
    if (isIndoors && currentIndoorKind === 'cottage' && founderIndoor.isPlayerInSameRoom()) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const indoorHits = raycaster.intersectObject(founderIndoor.founder.visualRoot, true);
      if (indoorHits.length > 0) {
        startTalkingToFounder();
        return;
      }
    }
    if (!isIndoors && founderPatrolEvent.isActive() && canPlayerStartTalk()) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const founderHits = raycaster.intersectObject(founderPatrolEvent.founder.visualRoot, true);
      if (founderHits.length > 0) {
        startTalkingToFounder();
        return;
      }
    }
    if (!isIndoors && !dojoRaidEvent.isActive() && !isProposalCinematicActive()) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const bandBtnHits = raycaster.intersectObject(village.bandShowButtonGroup, true);
      if (bandBtnHits.length > 0) {
        toggleBandShow();
        return;
      }
    }
    const picked = pickRabbitAtEvent(e);
    if (picked !== -1 && picked !== activeIndex) {
      startTalkingTo(rabbits[picked]);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (!isIndoors && !dojoRaidEvent.isActive() && !isProposalCinematicActive()) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const bandBtnHits = raycaster.intersectObject(village.bandShowButtonGroup, true);
      if (bandBtnHits.length > 0) {
        canvas.classList.add('hovering-rabbit');
        return;
      }
    }
    const picked = pickRabbitAtEvent(e);
    const canHoverTalk =
      picked !== -1 &&
      picked !== activeIndex &&
      canPlayerStartTalk() &&
      isRabbitAvailableForTalk(rabbits[picked]);
    canvas.classList.toggle('hovering-rabbit', canHoverTalk);
  });

  // --- Resize Handling ---
  window.addEventListener('resize', () => {
    camera.fov = getResponsiveFov();
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --- Main Loop ---
  const clock = new THREE.Clock();
  let lastAutoClockCheck = 0;
  let lastLodUpdate = -1;

  function animate(): void {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Periodically sync with computer clock when in Auto mode
    if (timeOfDayMode === 'auto' && elapsed - lastAutoClockCheck >= 5) {
      lastAutoClockCheck = elapsed;
      const detected = getComputerTimeOfDay();
      if (detected !== activeTimeOfDay) {
        activeTimeOfDay = detected;
        if (isSettingsOpen()) {
          updateSettingsHud();
        }
      }
    }

    // Auto-stand if daytime arrives while stargazing in an Aurora Igloo
    if (playerAuroraBedIndex >= 0 && activeTimeOfDay !== 'night') {
      exitAuroraBed(true);
    }

    // Smoothly blend sky, lighting, clouds, cottage windows & street lamps
    skyAtmosphere.setAuroraWatchingBoost(
      !isIndoors &&
        activeTimeOfDay === 'night' &&
        (playerAuroraBedIndex >= 0 || balloonCouple.isCoupleInAuroraIgloo())
    );
    skyAtmosphere.update(TIME_OF_DAY_PRESETS[activeTimeOfDay], dt, elapsed, {
      sunLight,
      hemiLight,
      rimLight,
      outdoorFog,
      outdoorBg,
      renderer,
      isIndoors,
    });
    village.setAtmosphere(
      skyAtmosphere.state.lampFactor,
      skyAtmosphere.state.windowFactor,
      skyAtmosphere.state.cloudColor,
      skyAtmosphere.state.cloudEmissive,
      skyAtmosphere.state.cloudEmissiveIntensity
    );

    const activeActor = rabbits[activeIndex];
    boats.root.visible = !isIndoors;
    picnicGathering.root.visible = !isIndoors;
    if (isIndoors) {
      nearBoat = false;
      boatPrompt.classList.add('hidden');
    }
    const isNight = activeTimeOfDay === 'night';
    if (isNight && !prevIsNightForFerris) {
      queueNightFerrisRabbits();
    }
    prevIsNightForFerris = isNight;
    const desiredBgmTrack: BgmTrackId | null =
      aibaBandShowEvent.isPlayingMusic()
        ? null
        : ferrisProposal.phase !== 'idle'
          ? 'proposal'
          : dojoRaidEvent.isActive()
            ? 'dojoRaid'
            : isWeddingPhotoActive
              ? 'chapel'
              : isIndoors
                ? currentIndoorKind === 'chapel'
                  ? 'chapel'
                  : currentIndoorKind === 'gym'
                    ? 'gym'
                    : currentIndoorKind === 'office'
                      ? 'office'
                      : 'cozyIndoor'
                : isNight
                  ? 'nightOutdoor'
                  : 'dayOutdoor';
    bgmSystem.update(dt, desiredBgmTrack);

    // Advance post-dismount collision immunity timers & sync night-time gear for all bunnies
    for (const r of rabbits) {
      if (r.vehicleSafeTimer > 0) {
        r.vehicleSafeTimer = Math.max(0, r.vehicleSafeTimer - dt);
      }
      r.doll.setNightMode(isNight && !isIndoors);
    }

    // Feed touch / virtual joystick inputs into player controller & vehicles
    const controlMode = boats.rowing
      ? 'boat'
      : isIndoors
      ? 'indoor'
      : playerBusRole === 'driver'
        ? 'bus'
        : isDriving
          ? 'car'
          : isBiking
            ? 'bike'
            : 'foot';
    mobileControls.setMode(controlMode, playerController.isHelicopterToggled());
    const suppressMobileControls =
      dialogueBox.isOpen() ||
      giftPicker.isOpen() ||
      isWeddingPhotoActive ||
      isSleeping ||
      isRunningTreadmill ||
      playerBusRole === 'passenger';
    if (mobileControls.setSuppressed(suppressMobileControls)) {
      syncHudLayoutMetrics();
    }

    const touchHonkNow = mobileHonkQueued;
    mobileHonkQueued = false;
    const vehicleTouchInput = {
      throttle: mobileControls.moveY,
      steer: -mobileControls.moveX,
      boost: mobileControls.sprinting,
      honk: touchHonkNow,
    };

    playerController.setTouchInput(
      mobileControls.moveX,
      mobileControls.moveY,
      mobileControls.sprinting,
      mobileControls.holdingJump
    );
    if (
      isLockBackMode &&
      !followCamera.isDragging() &&
      (Math.abs(mobileControls.moveX) > 0.08 || Math.abs(mobileControls.moveY) > 0.08)
    ) {
      followCamera.clearFreeLook();
    }

    if (isIndoors) {
      // Advance indoor occupancy timers for other rooms while locking the current room's NPCs
      indoorOccupancy.update(dt, elapsed, {
        isPlayerIndoors: true,
        playerIndoorRoom: getCurrentPlayerIndoorRoom(),
        activeActor,
        isGatheringEventActive: false,
        colliders: village.colliders,
        canStartGoingIndoors: isActorFreeToGoIndoors,
      });
      chiefLecture.update(dt, elapsed, {
        isPlayerIndoors: true,
        isPlayerInOffice: currentIndoorKind === 'office',
        activeActor,
        isBusyGlobal: false,
        isNight,
        canStartForActor: canStartChiefLectureActor,
        prepareActorForChase: (actor) => {
          cancelRoutines(actor);
          indoorOccupancy.exitIndoorToOutdoor(actor, true, village.colliders, 45);
        },
      });
      // Cozy indoor bedroom loop
      dialogueBox.update(dt);
      const isIndoorTalking = dialogueBox.isOpen();
      bbqPromptEl.classList.add('hidden');
      mulledWinePromptEl.classList.add('hidden');
      clothingStallPromptEl.classList.add('hidden');
      nightMarketPromptEl.classList.add('hidden');
      clothingShopModal.close();
      pondPromptEl.classList.add('hidden');
      spinnerPromptEl.classList.add('hidden');
      swingPromptEl.classList.add('hidden');
      seesawPromptEl.classList.add('hidden');
      benchPromptEl.classList.add('hidden');
      auroraBedPromptEl.classList.add('hidden');
      followCamera.dizzyAmount = 0;
      dizzyVignetteEl.style.opacity = '0';
      carPromptEl.classList.add('hidden');
      bikePromptEl.classList.add('hidden');
      busPromptEl.classList.add('hidden');
      talkPromptEl.classList.add('hidden');
      photoPromptEl.classList.add('hidden');
      bandShowPromptEl.classList.add('hidden');
      if (aibaBandShowEvent.isActive()) {
        aibaBandShowEvent.stop();
      }

      if (isSleeping) {
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sleeping: true,
        });
      } else if (isRunningTreadmill) {
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 5.2,
          maxSpeed: 5.2,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
        });
      } else if (lobbyStatueMimicTimer > 0) {
        lobbyStatueMimicTimer = Math.max(0, lobbyStatueMimicTimer - dt);
        const attempting = lobbyStatueMimicTimer > 1.85;
        if (!attempting && !lobbyStatueDidFall) {
          lobbyStatueDidFall = true;
          sfxSystem.playImpact();
          activeActor.dialogueCloud.showTemporaryLine(
            getLocale() === 'zh-TW'
              ? '哎呀平衡失敗跌低咗！！條腰差啲閃親… 😵💥'
              : 'Whoa—lost my balance and faceplanted!! Ouch… 😵💥',
            3.4
          );
          if (!lobby256Interior.isReceptionistHidden()) {
            lobby256Interior.showReceptionistLine(
              getLocale() === 'zh-TW'
                ? '哈哈小心啲呀，呢個藝術銅像動作太高難度啦！😂🏢'
                : 'Haha careful! That gallery bronze statue pose is pro-level hard! 😂🏢',
              3.8
            );
            lobby256Interior.triggerReceptionistReact(true, 'happy');
          }
          updateCottageHudText();
        }
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          helicopter: attempting,
          dizzy: attempting ? 0.85 : 0.4,
          knockedDown: !attempting,
          expression: attempting ? 'surprised' : 'angry',
        });
        if (lobbyStatueMimicTimer <= 0) {
          lobbyStatueDidFall = false;
          updateCottageHudText();
        }
      } else if (
        isSittingOnSofa ||
        isSittingInChiefChair ||
        isSittingInLobbySofa ||
        isSittingFloor10 ||
        isSittingFloor9 ||
        isSittingFloor8 ||
        isSittingFloor7 ||
        isSittingFloor6 ||
        isSittingRes256
      ) {
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: true,
        });
      } else if (isUsingMacbook) {
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: true,
          typing: true,
        });
      } else if (playerDiningSeatIndex >= 0) {
        const playerWeirdFace = founderIndoor.getWeirdFaceForActor(activeActor);
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: true,
          eating: playerWeirdFace === 'none',
          weirdFace: playerWeirdFace,
          dizzy: playerWeirdFace !== 'none' ? 0.18 : 0,
        });
      } else if (isUsingToilet || isTakingBath) {
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: true,
          bathing: isTakingBath,
        });
      } else if (isIndoorTalking) {
        const talkingNpc = dialogueBox.getNpc();
        const talkPos = dialogueBox.isTalkingToFounder()
          ? founderIndoor.getFounderAnchorPosition()
          : talkingNpc?.doll.root.position ?? null;
        activeActor.velocity.set(0, 0, 0);
        if (talkPos) {
          const dx = talkPos.x - activeActor.doll.root.position.x;
          const dz = talkPos.z - activeActor.doll.root.position.z;
          if (Math.hypot(dx, dz) > 0.05) {
            const targetYaw = Math.atan2(dx, dz);
            const diff = Math.atan2(
              Math.sin(targetYaw - activeActor.doll.root.rotation.y),
              Math.cos(targetYaw - activeActor.doll.root.rotation.y)
            );
            activeActor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
          }
        }
        if (playerChatKickTimer > 0) {
          playerChatKickTimer = Math.max(0, playerChatKickTimer - dt);
        }
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          kungfu: playerChatKickTimer > 0 ? 'kick' : 'none',
          expression: playerChatKickTimer > 0 ? 'happy' : undefined,
        });
      } else if (isDoingRabbitHomeHobby && currentRabbitHomeRoom) {
        const spot =
          currentRabbitHomeRoom.hobbyActorSpots[playerRabbitHomeHobbySlot] ??
          currentRabbitHomeRoom.hobbyActorSpots[0];
        applyHomeActivityAnimation(activeActor, spot.anim, dt, elapsed, spot.isSeated);
      } else if (isJoiningRabbitHomeGathering && currentRabbitHomeRoom) {
        const activeG = homeGathering.getActiveGathering();
        const isStageStanding = activeG?.activity === 'tryOn' || activeG?.activity === 'karaoke';
        if (isStageStanding) {
          const stage = currentRabbitHomeRoom.getGatheringStage();
          if (stage) {
            const swaySpeed = activeG?.activity === 'karaoke' ? 1.45 : 0.95;
            const swayAmp = activeG?.activity === 'karaoke' ? 0.36 : 0.52;
            activeActor.doll.root.rotation.set(
              0,
              stage.tryOnModelYaw + Math.sin(elapsed * swaySpeed) * swayAmp,
              0
            );
          }
        }
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 3.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: !isStageStanding,
          catwalk: isStageStanding ? 'pose' : 'none',
          waving: activeG?.activity === 'karaoke' && Math.sin(elapsed * 2.4) > 0.2,
          eating:
            (activeG?.activity === 'snacks' ||
              activeG?.activity === 'hotpot' ||
              activeG?.activity === 'movie') &&
            (elapsed * 0.4) % 6 < 2.2,
          expression: 'happy',
        });
      } else if (currentIndoorKind === 'rabbitHome' && currentRabbitHomeRoom) {
        playerController.update(
          activeActor,
          followCamera.yaw,
          dt,
          elapsed,
          currentRabbitHomeRoom.getAllColliders(),
          false,
          { halfW: currentRabbitHomeRoom.roomHalfW, halfD: currentRabbitHomeRoom.roomHalfD }
        );
      } else if (currentIndoorKind === 'chapel') {
        playerController.update(
          activeActor,
          followCamera.yaw,
          dt,
          elapsed,
          chapelInterior.colliders,
          false,
          { halfW: chapelInterior.roomHalfW, halfD: chapelInterior.roomHalfD }
        );
      } else if (currentIndoorKind === 'lobby256') {
        if (!elevator256Open && lobbyStatueMimicTimer <= 0) {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            lobby256Interior.colliders,
            false,
            { halfW: lobby256Interior.roomHalfW, halfD: lobby256Interior.roomHalfD }
          );
        }
      } else if (currentIndoorKind === 'floor11') {
        if (!elevator256Open) {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            floor11Interior.colliders,
            false,
            { halfW: floor11Interior.roomHalfW, halfD: floor11Interior.roomHalfD }
          );
        }
      } else if (currentIndoorKind === 'floor10') {
        if (!elevator256Open) {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            floor10Interior.colliders,
            false,
            { halfW: floor10Interior.roomHalfW, halfD: floor10Interior.roomHalfD }
          );
        }
      } else if (currentIndoorKind === 'floor9') {
        if (!elevator256Open) {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            floor9Interior.colliders,
            false,
            { halfW: floor9Interior.roomHalfW, halfD: floor9Interior.roomHalfD }
          );
        }
      } else if (currentIndoorKind === 'floor8') {
        if (!elevator256Open) {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            floor8Interior.colliders,
            false,
            { halfW: floor8Interior.roomHalfW, halfD: floor8Interior.roomHalfD }
          );
        }
      } else if (currentIndoorKind === 'floor7') {
        if (!elevator256Open) {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            floor7Interior.colliders,
            false,
            { halfW: floor7Interior.roomHalfW, halfD: floor7Interior.roomHalfD }
          );
        }
      } else if (currentIndoorKind === 'floor6') {
        if (!elevator256Open) {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            floor6Interior.colliders,
            false,
            { halfW: floor6Interior.roomHalfW, halfD: floor6Interior.roomHalfD }
          );
        }
      } else if (
        currentIndoorKind === 'floor5' ||
        currentIndoorKind === 'floor4' ||
        currentIndoorKind === 'floor3'
      ) {
        const resFloor = getActiveRes256Floor();
        if (resFloor && !elevator256Open) {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            resFloor.colliders,
            false,
            { halfW: resFloor.roomHalfW, halfD: resFloor.roomHalfD }
          );
        }
      } else if (currentIndoorKind === 'mathAcademy') {
        if (playerMathSeatIndex >= 0) {
          const seat = mathAcademyInterior.studentSeats[playerMathSeatIndex];
          if (seat) {
            activeActor.doll.root.position.copy(seat.seatPos);
            activeActor.doll.root.rotation.set(0, seat.faceYaw, 0);
            activeActor.doll.updateAnimation({
              dt,
              elapsed,
              speed: 0,
              maxSpeed: 4.5,
              verticalVelocity: 0,
              isGrounded: true,
              justLanded: false,
              sitting: true,
            });
          }
        } else if (!mathQuizModal.isOpen()) {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            mathAcademyInterior.colliders,
            false,
            {
              halfW: mathAcademyInterior.roomHalfW,
              halfD: mathAcademyInterior.roomHalfD,
            }
          );
        }
      } else if (currentIndoorKind === 'office') {
        playerController.update(
          activeActor,
          followCamera.yaw,
          dt,
          elapsed,
          officeInterior.colliders,
          false,
          { halfW: officeInterior.roomHalfW, halfD: officeInterior.roomHalfD }
        );
      } else if (currentIndoorKind === 'gym') {
        if (playerGymDummyIndex >= 0) {
          const dummy = gymInterior.dummies[playerGymDummyIndex];
          activeActor.doll.root.position.copy(dummy.spotPos);
          activeActor.doll.root.rotation.set(0, dummy.faceYaw, 0);

          playerGymPoseTimer -= dt;
          if (playerGymPoseTimer <= 0) {
            const next = nextGymPose(playerGymPose);
            playerGymPose = next.pose;
            playerGymPoseTimer = next.duration;
            playerGymHitTimer = Math.min(0.18, next.hitInterval);
          }

          if (playerGymPose === 'punch' || playerGymPose === 'kick' || playerGymPose === 'flyingKick') {
            playerGymHitTimer -= dt;
            if (playerGymHitTimer <= 0) {
              const hitKind = playerGymPose === 'punch' ? 'punch' : 'kick';
              gymInterior.triggerDummyHit(
                playerGymDummyIndex,
                hitKind,
                playerGymPose === 'flyingKick' ? 1.25 : 1.0
              );
              playerGymCombo += 1;
              playerGymHitTimer =
                playerGymPose === 'punch' ? 0.28 : playerGymPose === 'flyingKick' ? 0.24 : 0.34;
              updateCottageHudText();
            }
          }

          activeActor.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            kungfu: playerGymPose,
          });

          playerGymLineTimer -= dt;
          if (playerGymLineTimer <= 0) {
            const lines = t().cottage.gymPlayerLines;
            activeActor.dialogueCloud.showTemporaryLine(
              lines[playerGymLineIndex % lines.length],
              3.2
            );
            playerGymLineIndex = (playerGymLineIndex + 1) % lines.length;
            playerGymLineTimer = 4.6 + Math.random() * 2.4;
          }
        } else {
          playerController.update(
            activeActor,
            followCamera.yaw,
            dt,
            elapsed,
            gymInterior.colliders,
            false,
            { halfW: gymInterior.roomHalfW, halfD: gymInterior.roomHalfD }
          );
        }
      } else {
        if (playerFounderBotherTimer > 0) {
          playerFounderBotherTimer = Math.max(0, playerFounderBotherTimer - dt);
        }
        playerController.update(
          activeActor,
          followCamera.yaw,
          dt,
          elapsed,
          interior.getColliders(),
          false,
          { halfW: interior.roomHalfW, halfD: interior.roomHalfD },
          playerFounderBotherTimer > 0
        );
      }

      const p = activeActor.doll.root.position;
      if (currentIndoorKind === 'rabbitHome' && currentRabbitHomeRoom) {
        const room = currentRabbitHomeRoom;
        const maxBedSlots = room.spec.ownerIds.length > 1 ? 2 : 1;
        const restingHostCount = rabbitHomeHosts.filter(
          (h) => rabbits[h.rabbitIndex].homeActivityMode === 'rest'
        ).length;

        const prevNearRest = nearRabbitHomeRest;
        const prevNearHobbyIdx = nearRabbitHomeHobbyIndex;
        const prevNearHostIdx = nearRabbitHomeHostIndex;
        const prevNearGathering = nearRabbitHomeGathering;
        const prevNearExit = nearIndoorExit;

        const gatheringParticipants = homeGathering.updateIndoor(
          dt,
          elapsed,
          room,
          activeActor,
          isJoiningRabbitHomeGathering,
          isIndoorTalking ? dialogueBox.getNpc() : null
        );
        const gatheringActiveHere = homeGathering.isGatheringAtHome(room.spec.homeId);
        if (isJoiningRabbitHomeGathering && !gatheringActiveHere) {
          stopRabbitHomeGatheringJoin();
        }

        // If player snuck into an empty neighbor's bed, homeowner may walk in & catch them!
        if (
          isRestingInRabbitHome &&
          !homeEviction &&
          homeOwnerReturnTimer > 0 &&
          !room.spec.ownerIds.includes(activeActor.doll.config.id)
        ) {
          homeOwnerReturnTimer -= dt;
          if (homeOwnerReturnTimer <= 0) {
            const candidateOwnerIdx = rabbits.findIndex(
              (r, rIdx) =>
                rIdx !== activeIndex &&
                room.spec.ownerIds.includes(r.doll.config.id) &&
                !r.isNpcDriving &&
                !r.isNpcBiking &&
                !r.isOnBus &&
                !r.isOnOutdoorRide &&
                !r.isInStallEvent &&
                !r.isInCatwalkEvent &&
                !r.isInDojoRaidEvent &&
                !r.isInFounderPatrolEvent &&
                !r.inRingMatch
            );
            if (candidateOwnerIdx >= 0) {
              const owner = rabbits[candidateOwnerIdx];
              cancelNpcBbq(owner);
              cancelNpcPark(owner);
              cancelNpcPond(owner);
              cancelNpcMulledWine(owner);
              cancelNpcClothingStall(owner);
              cancelNpcPlazaBench(owner, village.plazaBench.sleepStandPos, village.plazaBench.yaw);
              owner.homeRoutine = 'atHomeInside';
              owner.indoorRoom = 'rabbitHome';
              owner.currentHomeTargetId = room.spec.homeId;
              owner.currentHomeDoorPos.copy(owner.houseDoorPos);
              owner.homeActivityMode = 'hobby';
              owner.homeRoutineTimer = 45;
              owner.doll.root.visible = true;
              owner.doll.setSelected(false);
              owner.doll.root.position.copy(room.spawnPos);
              owner.doll.root.rotation.set(0, Math.PI, 0);
              rabbitHomeHosts.push({
                rabbitIndex: candidateOwnerIdx,
                slotIndex: Math.max(0, room.spec.ownerIds.indexOf(owner.doll.config.id)),
                isOwner: true,
                lineTimer: 8,
                lineIndex: 0,
              });
              homeEviction = {
                ownerIndex: candidateOwnerIdx,
                target: 'player',
                intruderIndex: -1,
                phase: 'approaching',
                timer: 0,
              };
            }
          }
        }

        // Drive live indoor homeowner eviction animation (chasing out player OR sneaky 訓覺兔!)
        let evictPlayerNow = false;
        if (homeEviction) {
          const ev = homeEviction;
          const owner = rabbits[ev.ownerIndex];
          const copy = HOME_TRESPASS_LINES[getLocale()];
          if (ev.phase === 'approaching') {
            ev.timer += dt;
            const targetPos = room.restSpot;
            const dx = targetPos.x - owner.doll.root.position.x;
            const dz = targetPos.z - owner.doll.root.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.35 && ev.timer < 2.2) {
              const step = Math.min(dist, 3.8 * dt);
              owner.doll.root.position.x += (dx / dist) * step;
              owner.doll.root.position.z += (dz / dist) * step;
              owner.doll.root.position.y = 0;
              owner.doll.root.rotation.set(0, Math.atan2(dx, dz), 0);
              owner.doll.updateAnimation({
                dt,
                elapsed,
                speed: 3.8,
                maxSpeed: 4.5,
                verticalVelocity: 0,
                isGrounded: true,
                justLanded: false,
                expression: 'angry',
              });
            } else {
              ev.phase = 'scolding';
              ev.timer = 0;
              const targetActor = ev.target === 'player' ? activeActor : rabbits[ev.intruderIndex];
              const scoldPool =
                targetActor.doll.config.id === 'bluebell'
                  ? copy.ownerKickBluebellLines
                  : copy.ownerScoldLines;
              owner.dialogueCloud.showTemporaryLine(
                scoldPool[Math.floor(Math.random() * scoldPool.length)],
                3.8
              );
              const fleePool = copy.intruderFleeLines;
              targetActor.dialogueCloud.showTemporaryLine(
                fleePool[Math.floor(Math.random() * fleePool.length)],
                4.2
              );
            }
          } else if (ev.phase === 'scolding') {
            ev.timer += dt;
            const targetActor = ev.target === 'player' ? activeActor : rabbits[ev.intruderIndex];
            const lookDx = targetActor.doll.root.position.x - owner.doll.root.position.x;
            const lookDz = targetActor.doll.root.position.z - owner.doll.root.position.z;
            if (Math.hypot(lookDx, lookDz) > 0.05) {
              owner.doll.root.rotation.set(0, Math.atan2(lookDx, lookDz), 0);
            }
            owner.doll.updateAnimation({
              dt,
              elapsed,
              speed: 0,
              maxSpeed: 4.5,
              verticalVelocity: 0,
              isGrounded: true,
              justLanded: false,
              pushing: ev.timer > 0.55 && ev.timer < 1.25,
              expression: 'angry',
            });
            if (ev.timer >= 1.45) {
              if (ev.target === 'player') {
                evictPlayerNow = true;
              } else {
                const intr = rabbits[ev.intruderIndex];
                intr.homeActivityMode = 'hobby';
                intr.doll.setSleepBlanketStyle(null);
                intr.doll.root.position.copy(room.restSpot);
                ev.phase = 'fleeing';
                ev.timer = 0;
              }
            }
          } else if (ev.phase === 'fleeing') {
            ev.timer += dt;
            const intr = rabbits[ev.intruderIndex];
            const dx = room.doorPos.x - intr.doll.root.position.x;
            const dz = room.doorPos.z - intr.doll.root.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.45 && ev.timer < 2.2) {
              const step = Math.min(dist, 4.8 * dt);
              intr.doll.root.position.x += (dx / dist) * step;
              intr.doll.root.position.z += (dz / dist) * step;
              intr.doll.root.position.y = 0;
              intr.doll.root.rotation.set(0, Math.atan2(dx, dz), 0);
              intr.doll.updateAnimation({
                dt,
                elapsed,
                speed: 4.8,
                maxSpeed: 4.8,
                verticalVelocity: 0,
                isGrounded: true,
                justLanded: false,
                expression: 'surprised',
              });
            } else {
              // Intruder bolts right back out the front door into the village!
              cancelRabbitHomeRoutine(intr, true);
              intr.doll.root.visible = false;
              rabbitHomeHosts = rabbitHomeHosts.filter((h) => h.rabbitIndex !== ev.intruderIndex);
              homeEviction = null;
              updateCottageHudText();
            }
          }
        }

        if (evictPlayerNow) {
          const copy = HOME_TRESPASS_LINES[getLocale()];
          const fleeLine =
            copy.intruderFleeLines[Math.floor(Math.random() * copy.intruderFleeLines.length)];
          exitCottage();
          // Give the evicted player a cheeky little stumble hop out onto the front path!
          const outX = Math.sin(returnDoorYaw);
          const outZ = Math.cos(returnDoorYaw);
          activeActor.doll.root.position.x += outX * 1.1;
          activeActor.doll.root.position.z += outZ * 1.1;
          activeActor.doll.root.position.y =
            getTerrainHeight(activeActor.doll.root.position.x, activeActor.doll.root.position.z) + 0.1;
          activeActor.verticalVelocity = 4.6;
          activeActor.isGrounded = false;
          activeActor.dialogueCloud.showTemporaryLine(fleeLine, 4.4);
          return;
        }

        const onExitMat = room.isOnExitMat(p);
        let closestHostIdx = -1;
        let closestHostDist = 2.25;
        if (
          !isRestingInRabbitHome &&
          !isDoingRabbitHomeHobby &&
          !isJoiningRabbitHomeGathering &&
          !homeEviction
        ) {
          for (const h of rabbitHomeHosts) {
            const d = p.distanceTo(rabbits[h.rabbitIndex].doll.root.position);
            if (d < closestHostDist) {
              closestHostDist = d;
              closestHostIdx = h.rabbitIndex;
            }
          }
          if (!onExitMat) {
            for (const gp of gatheringParticipants) {
              const d = p.distanceTo(gp.actor.doll.root.position);
              if (d < 1.45 && d < closestHostDist) {
                closestHostDist = d;
                closestHostIdx = gp.rabbitIndex;
              }
            }
          }
        }
        nearRabbitHomeHostIndex = closestHostIdx;
        const gatheringStage = room.getGatheringStage();
        const distToGatheringCenter = gatheringStage
          ? Math.hypot(p.x - gatheringStage.center.x, p.z - gatheringStage.center.z)
          : Infinity;
        const distToGatheringPlayerSeat = gatheringStage
          ? Math.hypot(
              p.x - gatheringStage.getPlayerSeat().pos.x,
              p.z - gatheringStage.getPlayerSeat().pos.z
            )
          : Infinity;
        const inGatheringZone =
          distToGatheringCenter < 1.6 || distToGatheringPlayerSeat < 0.55;
        nearRabbitHomeGathering =
          gatheringActiveHere &&
          gatheringStage !== null &&
          !onExitMat &&
          !isRestingInRabbitHome &&
          !isDoingRabbitHomeHobby &&
          !isJoiningRabbitHomeGathering &&
          !homeEviction &&
          inGatheringZone &&
          !(closestHostIdx >= 0 && closestHostDist < 1.15 && closestHostDist < distToGatheringPlayerSeat);
        nearRabbitHomeRest =
          !isRestingInRabbitHome &&
          !isDoingRabbitHomeHobby &&
          !isJoiningRabbitHomeGathering &&
          !homeEviction &&
          restingHostCount < maxBedSlots &&
          nearRabbitHomeHostIndex < 0 &&
          !nearRabbitHomeGathering &&
          p.distanceTo(room.restSpot) < 1.95;

        let closestHobbyIdx = -1;
        if (
          !isRestingInRabbitHome &&
          !isDoingRabbitHomeHobby &&
          !isJoiningRabbitHomeGathering &&
          !homeEviction &&
          nearRabbitHomeHostIndex < 0 &&
          !nearRabbitHomeGathering &&
          !nearRabbitHomeRest
        ) {
          let bestHobbyDist = 1.65;
          room.hobbyActorSpots.forEach((spot, sIdx) => {
            const occupiedByHost = rabbitHomeHosts.some(
              (h) =>
                rabbits[h.rabbitIndex].homeActivityMode === 'hobby' &&
                h.slotIndex % room.hobbyActorSpots.length === sIdx
            );
            if (occupiedByHost) return;
            const dPos = Math.hypot(p.x - spot.pos.x, p.z - spot.pos.z);
            const dStand = Math.hypot(p.x - spot.standPos.x, p.z - spot.standPos.z);
            const d = Math.min(dPos, dStand);
            if (d < bestHobbyDist) {
              bestHobbyDist = d;
              closestHobbyIdx = sIdx;
            }
          });
        }
        nearRabbitHomeHobbyIndex = closestHobbyIdx;
        nearIndoorExit =
          !isRestingInRabbitHome &&
          !isDoingRabbitHomeHobby &&
          !isJoiningRabbitHomeGathering &&
          !homeEviction &&
          nearRabbitHomeHostIndex < 0 &&
          !nearRabbitHomeGathering &&
          !nearRabbitHomeRest &&
          nearRabbitHomeHobbyIndex < 0 &&
          onExitMat;

        if (
          prevNearRest !== nearRabbitHomeRest ||
          prevNearHobbyIdx !== nearRabbitHomeHobbyIndex ||
          prevNearHostIdx !== nearRabbitHomeHostIndex ||
          prevNearGathering !== nearRabbitHomeGathering ||
          prevNearExit !== nearIndoorExit
        ) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          isIndoorTalking ||
            (homeEviction !== null && homeEviction.target === 'player') ||
            !(
              isRestingInRabbitHome ||
              isDoingRabbitHomeHobby ||
              isJoiningRabbitHomeGathering ||
              nearRabbitHomeGathering ||
              nearRabbitHomeHostIndex >= 0 ||
              nearRabbitHomeRest ||
              nearRabbitHomeHobbyIndex >= 0 ||
              nearIndoorExit
            )
        );

        let anyHostSleeping = false;
        for (const h of rabbitHomeHosts) {
          const host = rabbits[h.rabbitIndex];
          if (
            homeEviction &&
            ((homeEviction.ownerIndex === h.rabbitIndex && homeEviction.phase !== 'fleeing') ||
              (homeEviction.target === 'npc' &&
                homeEviction.intruderIndex === h.rabbitIndex &&
                homeEviction.phase === 'fleeing'))
          ) {
            host.dialogueCloud.deferRandomLine(2.5, true);
            host.dialogueCloud.update(dt, elapsed, false, 0, false, false);
            continue;
          }
          const hostIsResting = host.homeActivityMode === 'rest';
          if (hostIsResting) anyHostSleeping = true;
          const hostSpot = room.hobbyActorSpots[h.slotIndex % room.hobbyActorSpots.length] ?? room.hobbyActorSpots[0];
          const hostProf = getRabbitHomeOwnerProfile(room.spec, host.doll.config.id);

          if (isIndoorTalking && dialogueBox.getNpc() === host) {
            host.doll.updateAnimation({
              dt,
              elapsed,
              speed: 0,
              maxSpeed: 3.5,
              verticalVelocity: 0,
              isGrounded: true,
              justLanded: false,
              sitting: !hostIsResting && hostSpot.isSeated,
              sleeping: hostIsResting,
              expression: 'happy',
            });
          } else {
            const anim = hostIsResting ? 'sleeping' : hostSpot.anim;
            applyHomeActivityAnimation(host, anim, dt, elapsed, hostSpot.isSeated);
            h.lineTimer -= dt;
            if (h.lineTimer <= 0) {
              const isZh = getLocale() === 'zh-TW';
              const lines = !h.isOwner
                ? HOME_TRESPASS_LINES[getLocale()].bluebellInsideTrespassLines
                : hostIsResting
                  ? isZh
                    ? hostProf.insideRestLinesZh
                    : hostProf.insideRestLinesEn
                  : isZh
                    ? hostProf.insideHobbyLinesZh
                    : hostProf.insideHobbyLinesEn;
              if (lines.length > 0) {
                host.dialogueCloud.showTemporaryLine(
                  lines[h.lineIndex % lines.length],
                  4.5
                );
                h.lineIndex = (h.lineIndex + 1) % lines.length;
              }
              h.lineTimer = 6.5 + Math.random() * 4.0;
            }
          }
          host.dialogueCloud.deferRandomLine(2.5, true);
          host.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        }

        activeActor.dialogueCloud.update(
          dt,
          elapsed,
          !(isRestingInRabbitHome || isDoingRabbitHomeHobby || isJoiningRabbitHomeGathering),
          0,
          false,
          false
        );
        room.update(dt, elapsed, isRestingInRabbitHome || anyHostSleeping, camera.position);
      } else if (currentIndoorKind === 'chapel') {
        const prevNearStatue = nearAngelStatue;
        const prevNearExit = nearIndoorExit;
        nearBed = false;
        nearAngelStatue = p.distanceTo(chapelInterior.statueSpot) < 2.65;
        nearIndoorExit = !nearAngelStatue && chapelInterior.isOnExitMat(p);
        if (prevNearStatue !== nearAngelStatue || prevNearExit !== nearIndoorExit) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle('hidden', !(nearAngelStatue || nearIndoorExit));

        if (angelBlessingTimer > 0) {
          angelBlessingTimer = Math.max(0, angelBlessingTimer - dt);
        }
        activeActor.dialogueCloud.update(dt, elapsed, angelBlessingTimer <= 0, 0, false, false);
        chapelInterior.update(dt, elapsed, camera.position);
      } else if (currentIndoorKind === 'lobby256') {
        const prevNearElev = nearLobbyElevator;
        const prevNearBluebell = nearLobbySleepBluebell;
        const prevNearRec = nearLobbyReception;
        const prevNearSofa = nearLobbySofa;
        const prevNearStatue = nearLobbyStatue;
        const prevNearExit = nearIndoorExit;
        nearBed = false;
        nearAngelStatue = false;
        nearLobbyElevator =
          !isSittingInLobbySofa &&
          lobbyStatueMimicTimer <= 0 &&
          p.distanceTo(lobby256Interior.elevatorSpot) < 1.95;
        nearLobbySleepBluebell =
          !isSittingInLobbySofa &&
          lobbyStatueMimicTimer <= 0 &&
          !nearLobbyElevator &&
          lobbyNpcSleeping &&
          lobbyBluebellDisturbedTimer <= 0 &&
          p.distanceTo(lobby256Interior.loungeNpcSleepSpot) < 2.25;
        nearLobbyReception =
          !isSittingInLobbySofa &&
          lobbyStatueMimicTimer <= 0 &&
          !nearLobbyElevator &&
          !nearLobbySleepBluebell &&
          !lobby256Interior.isReceptionistHidden() &&
          p.distanceTo(lobby256Interior.receptionSpot) < 2.25;
        nearLobbySofa =
          !isSittingInLobbySofa &&
          lobbyStatueMimicTimer <= 0 &&
          !nearLobbyElevator &&
          !nearLobbySleepBluebell &&
          !nearLobbyReception &&
          p.distanceTo(lobby256Interior.loungeSofaSpot) < 1.95;
        nearLobbyStatue =
          !isSittingInLobbySofa &&
          lobbyStatueMimicTimer <= 0 &&
          !nearLobbyElevator &&
          !nearLobbySleepBluebell &&
          !nearLobbyReception &&
          !nearLobbySofa &&
          p.distanceTo(lobby256Interior.statueSpot) < 2.2;
        nearIndoorExit =
          !isSittingInLobbySofa &&
          lobbyStatueMimicTimer <= 0 &&
          !nearLobbyElevator &&
          !nearLobbySleepBluebell &&
          !nearLobbyReception &&
          !nearLobbySofa &&
          !nearLobbyStatue &&
          lobby256Interior.isOnExitMat(p);
        if (
          prevNearElev !== nearLobbyElevator ||
          prevNearBluebell !== nearLobbySleepBluebell ||
          prevNearRec !== nearLobbyReception ||
          prevNearSofa !== nearLobbySofa ||
          prevNearStatue !== nearLobbyStatue ||
          prevNearExit !== nearIndoorExit
        ) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          isIndoorTalking ||
            elevator256Open ||
            !(
              isSittingInLobbySofa ||
              nearLobbyElevator ||
              nearLobbySleepBluebell ||
              nearLobbyReception ||
              nearLobbySofa ||
              nearLobbyStatue ||
              nearIndoorExit
            )
        );
        if (lobbyBellTimer > 0) {
          lobbyBellTimer = Math.max(0, lobbyBellTimer - dt);
        }
        if (
          !isIndoorTalking &&
          !lobby256Interior.isReceptionistHidden() &&
          !lobby256Interior.isLeungVisitingReception() &&
          lobby256Interior.getGegeLobbyMode() === 'none'
        ) {
          lobbyReceptionIdleTimer -= dt;
          if (lobbyReceptionIdleTimer <= 0) {
            const idleLines = LOBBY_RECEPTION_DIALOGUES[getLocale()].idleLines;
            if (idleLines.length > 0) {
              const line = idleLines[lobbyReceptionIdleIndex % idleLines.length];
              lobbyReceptionIdleIndex = (lobbyReceptionIdleIndex + 1) % idleLines.length;
              lobby256Interior.showReceptionistLine(line, 4.6);
            }
            lobbyReceptionIdleTimer = 7.2 + Math.random() * 3.0;
          }
        }
        const lobbyGroups: SeatedGroup[] = [];
        if (isSittingInLobbySofa && lobbyNpcSitting && lobbyNpcIndex >= 0) {
          lobbyGroups.push({
            groupId: 'lobbySofa',
            kind: 'lobbySofa',
            members: [activeActor, rabbits[lobbyNpcIndex]],
          });
        }
        seatedChatter.update(dt, lobbyGroups, activeActor, isIndoorTalking);
        if (lobbyNpcIndex >= 0 && (lobbyNpcSitting || lobbyNpcSleeping)) {
          const lounger = rabbits[lobbyNpcIndex];
          let isDisturbedNow = false;
          if (lobbyNpcSleeping && lobbyBluebellDisturbedTimer > 0) {
            lobbyBluebellDisturbedTimer = Math.max(0, lobbyBluebellDisturbedTimer - dt);
            isDisturbedNow = lobbyBluebellDisturbedTimer > 0;
            if (!isDisturbedNow) {
              // 訓覺兔 grumbles and flops right back down under his blanket!
              const sleepPos = lobby256Interior.loungeNpcSleepSurface;
              lounger.doll.root.position.set(sleepPos.x, sleepPos.y, sleepPos.z);
              lounger.doll.root.rotation.set(
                -Math.PI / 2,
                lobby256Interior.loungeNpcSleepYaw + Math.PI / 2,
                0
              );
              updateCottageHudText();
            }
          }
          lounger.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            sitting: lobbyNpcSitting || isDisturbedNow,
            sleeping: lobbyNpcSleeping && !isDisturbedNow,
            expression: isDisturbedNow ? 'angry' : undefined,
          });
          if (lobbyNpcSleeping && !isDisturbedNow) {
            lobbyNpcSleepLineTimer -= dt;
            if (lobbyNpcSleepLineTimer <= 0) {
              const sleepMsg =
                getLocale() === 'zh-TW'
                  ? 'zZz… 256 大堂張梳化好軟好好瞓呀… 💤🛋️'
                  : 'zZz… 256 Lobby sofa is so soft and cozy… 💤🛋️';
              lounger.dialogueCloud.showTemporaryLine(sleepMsg, 4.2);
              lobbyNpcSleepLineTimer = 6.5 + Math.random() * 2.5;
            }
          }
          lounger.dialogueCloud.deferRandomLine(2.5, true);
          lounger.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        }
        activeActor.dialogueCloud.update(
          dt,
          elapsed,
          !seatedChatter.isPlayerSpeaking(activeActor) && lobbyBellTimer <= 0,
          0,
          false,
          false
        );
        lobby256Interior.update(dt, elapsed, camera.position);
      } else if (currentIndoorKind === 'floor11') {
        const prevNearElev = nearLobbyElevator;
        const prevNearDesk = nearFloor11Desk;
        nearLobbyElevator = p.distanceTo(floor11Interior.elevatorSpot) < 1.95;
        nearFloor11Desk = !nearLobbyElevator && p.distanceTo(floor11Interior.deskSpot) < 2.0;
        if (prevNearElev !== nearLobbyElevator || prevNearDesk !== nearFloor11Desk) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          elevator256Open || !(nearLobbyElevator || nearFloor11Desk)
        );
        activeActor.dialogueCloud.update(dt, elapsed, true, 0, false, false);
        floor11Interior.update(dt, elapsed, camera.position);
      } else if (currentIndoorKind === 'floor10') {
        const prevNearElev = nearLobbyElevator;
        const prevNearDine = nearFloor10Dine;
        nearLobbyElevator =
          !isSittingFloor10 && p.distanceTo(floor10Interior.elevatorSpot) < 1.95;
        nearFloor10Dine =
          !isSittingFloor10 &&
          !nearLobbyElevator &&
          p.distanceTo(floor10Interior.dineSpot) < 2.0;
        if (prevNearElev !== nearLobbyElevator || prevNearDine !== nearFloor10Dine) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          elevator256Open || !(isSittingFloor10 || nearLobbyElevator || nearFloor10Dine)
        );
        activeActor.dialogueCloud.update(dt, elapsed, true, 0, false, false);
        floor10Interior.update(dt, elapsed, camera.position);
      } else if (currentIndoorKind === 'floor9') {
        const prevNearElev = nearLobbyElevator;
        const prevNearDine = nearFloor9Dine;
        nearLobbyElevator =
          !isSittingFloor9 && p.distanceTo(floor9Interior.elevatorSpot) < 1.95;
        nearFloor9Dine =
          !isSittingFloor9 &&
          !nearLobbyElevator &&
          p.distanceTo(floor9Interior.dineSpot) < 2.1;
        if (prevNearElev !== nearLobbyElevator || prevNearDine !== nearFloor9Dine) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          elevator256Open || !(isSittingFloor9 || nearLobbyElevator || nearFloor9Dine)
        );
        activeActor.dialogueCloud.update(dt, elapsed, true, 0, false, false);
        floor9Interior.update(dt, elapsed, camera.position);
      } else if (currentIndoorKind === 'floor8') {
        const prevNearElev = nearLobbyElevator;
        const prevNearDine = nearFloor8Dine;
        nearLobbyElevator =
          !isSittingFloor8 && p.distanceTo(floor8Interior.elevatorSpot) < 1.95;
        nearFloor8Dine =
          !isSittingFloor8 &&
          !nearLobbyElevator &&
          p.distanceTo(floor8Interior.dineSpot) < 2.1;
        if (prevNearElev !== nearLobbyElevator || prevNearDine !== nearFloor8Dine) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          elevator256Open || !(isSittingFloor8 || nearLobbyElevator || nearFloor8Dine)
        );
        activeActor.dialogueCloud.update(dt, elapsed, true, 0, false, false);
        floor8Interior.update(dt, elapsed, camera.position);
      } else if (currentIndoorKind === 'floor7') {
        const prevNearElev = nearLobbyElevator;
        const prevNearDine = nearFloor7Dine;
        nearLobbyElevator =
          !isSittingFloor7 && p.distanceTo(floor7Interior.elevatorSpot) < 1.95;
        nearFloor7Dine =
          !isSittingFloor7 &&
          !nearLobbyElevator &&
          p.distanceTo(floor7Interior.dineSpot) < 2.1;
        if (prevNearElev !== nearLobbyElevator || prevNearDine !== nearFloor7Dine) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          elevator256Open || !(isSittingFloor7 || nearLobbyElevator || nearFloor7Dine)
        );
        activeActor.dialogueCloud.update(dt, elapsed, true, 0, false, false);
        floor7Interior.update(dt, elapsed, camera.position);
      } else if (currentIndoorKind === 'floor6') {
        const prevNearElev = nearLobbyElevator;
        const prevNearDine = nearFloor6Dine;
        nearLobbyElevator =
          !isSittingFloor6 && p.distanceTo(floor6Interior.elevatorSpot) < 1.95;
        nearFloor6Dine =
          !isSittingFloor6 &&
          !nearLobbyElevator &&
          p.distanceTo(floor6Interior.dineSpot) < 2.1;
        if (prevNearElev !== nearLobbyElevator || prevNearDine !== nearFloor6Dine) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          elevator256Open || !(isSittingFloor6 || nearLobbyElevator || nearFloor6Dine)
        );
        activeActor.dialogueCloud.update(dt, elapsed, true, 0, false, false);
        floor6Interior.update(dt, elapsed, camera.position);
      } else if (
        currentIndoorKind === 'floor5' ||
        currentIndoorKind === 'floor4' ||
        currentIndoorKind === 'floor3'
      ) {
        const resFloor = getActiveRes256Floor();
        if (resFloor) {
          if (res256FeatureCloudTimer > 0) {
            res256FeatureCloudTimer = Math.max(0, res256FeatureCloudTimer - dt);
          }
          const prevNearElev = nearLobbyElevator;
          const prevNearSofa = nearRes256Sofa;
          const prevNearBed = nearRes256Bed;
          const prevNearFeature = nearRes256Feature;
          nearLobbyElevator =
            !isSittingRes256 &&
            !isSleepingRes256 &&
            p.distanceTo(resFloor.elevatorSpot) < 1.95;
          nearRes256Bed =
            !isSittingRes256 &&
            !isSleepingRes256 &&
            !nearLobbyElevator &&
            p.distanceTo(resFloor.bedSpot) < 2.05;
          nearRes256Sofa =
            !isSittingRes256 &&
            !isSleepingRes256 &&
            !nearLobbyElevator &&
            !nearRes256Bed &&
            p.distanceTo(resFloor.sofaSpot) < 2.05;
          nearRes256Feature =
            !isSittingRes256 &&
            !isSleepingRes256 &&
            !nearLobbyElevator &&
            !nearRes256Bed &&
            !nearRes256Sofa &&
            p.distanceTo(resFloor.featureSpot) < 2.05;
          if (
            prevNearElev !== nearLobbyElevator ||
            prevNearSofa !== nearRes256Sofa ||
            prevNearBed !== nearRes256Bed ||
            prevNearFeature !== nearRes256Feature
          ) {
            updateCottageHudText();
          }
          cottagePromptEl.classList.toggle(
            'hidden',
            elevator256Open ||
              !(
                isSittingRes256 ||
                isSleepingRes256 ||
                nearLobbyElevator ||
                nearRes256Sofa ||
                nearRes256Bed ||
                nearRes256Feature
              )
          );
          const resGroups: SeatedGroup[] = [];
          const sofaBuddy = resFloor.getSofaResident();
          if (isSittingRes256 && sofaBuddy) {
            resGroups.push({
              groupId: `res256-${resFloor.floorId}`,
              kind: resFloor.floorId === 'floor4' ? 'res256Japandi' : 'res256Nordic',
              members: [activeActor, sofaBuddy],
            });
          }
          seatedChatter.update(dt, resGroups, activeActor, isIndoorTalking);
          const showPlayerResCloud =
            seatedChatter.isPlayerSpeaking(activeActor) || res256FeatureCloudTimer > 0;
          if (showPlayerResCloud) {
            activeActor.dialogueCloud.deferRandomLine(2.5, true);
          }
          activeActor.dialogueCloud.update(
            dt,
            elapsed,
            !showPlayerResCloud,
            0,
            false,
            false,
            showPlayerResCloud
          );
          resFloor.update(
            dt,
            elapsed,
            isSleepingRes256,
            camera.position,
            (actor) => seatedChatter.isInSeatedGroup(actor)
          );
        }
      } else if (currentIndoorKind === 'mathAcademy') {
        const prevNearQuiz = nearMathQuiz;
        const prevNearSeat = nearMathSeatIndex;
        const prevNearExit = nearIndoorExit;
        nearBed = false;
        nearAngelStatue = false;
        nearMathQuiz =
          playerMathSeatIndex < 0 &&
          p.distanceTo(mathAcademyInterior.quizSpot) < 1.95;

        let closestSeat = -1;
        let closestSeatDist = 1.45;
        if (playerMathSeatIndex < 0 && !nearMathQuiz) {
          for (const s of mathAcademyInterior.studentSeats) {
            const dist = Math.hypot(p.x - s.seatPos.x, p.z - s.seatPos.z);
            if (dist < closestSeatDist) {
              closestSeatDist = dist;
              closestSeat = s.index;
            }
          }
        }
        nearMathSeatIndex = closestSeat;
        nearIndoorExit =
          playerMathSeatIndex < 0 &&
          !nearMathQuiz &&
          nearMathSeatIndex < 0 &&
          mathAcademyInterior.isOnExitMat(p);

        if (
          prevNearQuiz !== nearMathQuiz ||
          prevNearSeat !== nearMathSeatIndex ||
          prevNearExit !== nearIndoorExit
        ) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          isIndoorTalking ||
            mathQuizModal.isOpen() ||
            !(
              playerMathSeatIndex >= 0 ||
              nearMathQuiz ||
              nearMathSeatIndex >= 0 ||
              nearIndoorExit
            )
        );

        if (mathDeanIndex >= 0) {
          const dean = rabbits[mathDeanIndex];
          dean.doll.root.position.copy(mathAcademyInterior.teacherSpot);
          dean.doll.root.rotation.set(0, Math.sin(elapsed * 0.7) * 0.14, 0);
          dean.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            sitting: false,
          });
          if (!mathQuizModal.isOpen()) {
            mathDeanLineTimer -= dt;
            if (mathDeanLineTimer <= 0) {
              const deanLines = t().cottage.mathDeanLines;
              dean.dialogueCloud.showTemporaryLine(
                deanLines[mathDeanLineIndex % deanLines.length],
                5.0
              );
              mathDeanLineIndex = (mathDeanLineIndex + 1) % deanLines.length;
              mathDeanLineTimer = 6.8 + Math.random() * 2.5;
            }
          }
          dean.dialogueCloud.deferRandomLine(2.5, true);
          dean.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        }

        activeActor.dialogueCloud.update(
          dt,
          elapsed,
          playerMathSeatIndex < 0,
          0,
          false,
          false
        );
        mathAcademyInterior.update(dt, elapsed, camera.position);
      } else if (currentIndoorKind === 'office') {
        const prevNearDesk = nearChiefDesk;
        const prevNearExit = nearIndoorExit;
        nearBed = false;
        nearAngelStatue = false;
        nearChiefDesk =
          !isSittingInChiefChair && p.distanceTo(officeInterior.deskSpot) < 2.2;
        nearIndoorExit =
          !isSittingInChiefChair &&
          !nearChiefDesk &&
          officeInterior.isOnExitMat(p);
        if (prevNearDesk !== nearChiefDesk || prevNearExit !== nearIndoorExit) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          isIndoorTalking || !(isSittingInChiefChair || nearChiefDesk || nearIndoorExit)
        );

        if (chiefLecture.isPlayerInOfficeWithLecture()) {
          chiefLecture.updateOffice(
            dt,
            elapsed,
            isIndoorTalking,
            isNight,
            placeActorInChiefChair
          );
        } else if (chiefNpcAtDesk && chiefNpcIndex >= 0) {
          const chief = rabbits[chiefNpcIndex];
          placeActorInChiefChair(chief);
          chief.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            sitting: true,
          });
          if (!isIndoorTalking) {
            chiefNpcLineTimer -= dt;
            if (chiefNpcLineTimer <= 0) {
              const chiefLines = t().cottage.chiefIdleLines;
              chief.dialogueCloud.showTemporaryLine(
                chiefLines[chiefNpcLineIndex % chiefLines.length],
                4.6
              );
              chiefNpcLineIndex = (chiefNpcLineIndex + 1) % chiefLines.length;
              chiefNpcLineTimer = 7.0 + Math.random() * 3.0;
            }
          }
          chief.dialogueCloud.deferRandomLine(2.5, true);
          chief.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        }

        activeActor.dialogueCloud.update(dt, elapsed, !isSittingInChiefChair, 0, false, false);
        officeInterior.update(dt, elapsed, camera.position);
      } else if (currentIndoorKind === 'gym') {
        const prevNearDummy = nearGymDummyIndex;
        const prevNearExit = nearIndoorExit;
        nearBed = false;
        nearAngelStatue = false;

        let closestDummy = -1;
        let closestDist = 1.9;
        if (playerGymDummyIndex < 0) {
          for (const d of gymInterior.dummies) {
            const occupiedByNpc = gymNpcTrainees.some((tr) => tr.dummyIndex === d.index);
            if (occupiedByNpc) continue;
            const dist = p.distanceTo(d.spotPos);
            if (dist < closestDist) {
              closestDist = dist;
              closestDummy = d.index;
            }
          }
        }
        nearGymDummyIndex = closestDummy;
        nearIndoorExit =
          playerGymDummyIndex < 0 &&
          nearGymDummyIndex < 0 &&
          gymInterior.isOnExitMat(p);
        if (prevNearDummy !== nearGymDummyIndex || prevNearExit !== nearIndoorExit) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          !(playerGymDummyIndex >= 0 || nearGymDummyIndex >= 0 || nearIndoorExit)
        );

        // Update any 粗腳兔 masters practicing on wooden dummies inside the gym!
        for (const trainee of gymNpcTrainees) {
          const master = rabbits[trainee.rabbitIndex];
          const dummy = gymInterior.dummies[trainee.dummyIndex];
          master.doll.root.position.copy(dummy.spotPos);
          master.doll.root.rotation.set(0, dummy.faceYaw, 0);

          trainee.poseTimer -= dt;
          if (trainee.poseTimer <= 0) {
            const next = nextGymPose(trainee.pose);
            trainee.pose = next.pose;
            trainee.poseTimer = next.duration;
            trainee.hitTimer = Math.min(0.2, next.hitInterval);
          }

          if (trainee.pose === 'punch' || trainee.pose === 'kick' || trainee.pose === 'flyingKick') {
            trainee.hitTimer -= dt;
            if (trainee.hitTimer <= 0) {
              const hitKind = trainee.pose === 'punch' ? 'punch' : 'kick';
              gymInterior.triggerDummyHit(
                trainee.dummyIndex,
                hitKind,
                trainee.pose === 'flyingKick' ? 1.2 : 0.95
              );
              trainee.hitTimer =
                trainee.pose === 'punch' ? 0.3 : trainee.pose === 'flyingKick' ? 0.25 : 0.36;
            }
          }

          master.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            kungfu: trainee.pose,
          });

          trainee.lineTimer -= dt;
          if (trainee.lineTimer <= 0) {
            const npcLines = t().cottage.gymNpcLines;
            master.dialogueCloud.showTemporaryLine(
              npcLines[trainee.lineIndex % npcLines.length],
              3.8
            );
            trainee.lineIndex = (trainee.lineIndex + 1) % npcLines.length;
            trainee.lineTimer = 6.2 + Math.random() * 3.4;
          }
          master.dialogueCloud.deferRandomLine(2.5, true);
          master.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        }

        activeActor.dialogueCloud.update(dt, elapsed, playerGymDummyIndex < 0, 0, false, false);
        gymInterior.update(dt, elapsed, camera.position);
      } else {
        const prevNearBed = nearBed;
        const prevNearTreadmill = nearTreadmill;
        const prevNearSofa = nearSofa;
        const prevNearTv = nearTv;
        const prevNearMacbook = nearMacbook;
        const prevNearDining = nearDiningSeatIndex;
        const prevNearClockDoor = nearClockDoor;
        const prevNearToilet = nearToilet;
        const prevNearBathtub = nearBathtub;
        const prevNearExit = nearIndoorExit;
        nearAngelStatue = false;
        const founderSpotHere = founderIndoor.isPlayerInSameRoom()
          ? founderIndoor.getCurrentSpot()
          : 'none';
        nearBed =
          currentCottageHasBed &&
          founderSpotHere !== 'bedPhone' &&
          !isSleeping &&
          !isRunningTreadmill &&
          p.distanceTo(interior.bedSpot) < 2.25;
        nearTreadmill =
          currentCottageHasBed &&
          founderSpotHere !== 'treadmill' &&
          !isSleeping &&
          !isRunningTreadmill &&
          !nearBed &&
          p.distanceTo(interior.treadmillSpot) < 1.85;
        nearMacbook =
          currentCottageIsLiving &&
          !isSittingOnSofa &&
          !isUsingMacbook &&
          !macbookNpcUsing &&
          Math.hypot(p.x - interior.macbookSpot.x, p.z - interior.macbookSpot.z) < 1.35;
        nearSofa =
          currentCottageIsLiving &&
          founderSpotHere !== 'sofaTvAliens' &&
          !isSittingOnSofa &&
          !isUsingMacbook &&
          !nearMacbook &&
          p.x < -1.15 &&
          p.z > -2.35 &&
          p.z < 2.85;
        nearTv =
          currentCottageIsLiving &&
          !isSittingOnSofa &&
          !isUsingMacbook &&
          !nearMacbook &&
          !nearSofa &&
          p.distanceTo(interior.tvSpot) < 1.95;
        nearClockDoor =
          currentCottageIsKitchen &&
          playerDiningSeatIndex < 0 &&
          p.distanceTo(interior.clockDoorSpot) < 1.55;
        nearToilet =
          currentCottageIsBathroom &&
          !bathroomShower.isOccupied() &&
          !isUsingToilet &&
          !isTakingBath &&
          Math.hypot(p.x - interior.toiletSeatPos.x, p.z - interior.toiletSeatPos.z) < 1.45;
        nearBathtub =
          currentCottageIsBathroom &&
          !bathroomShower.isOccupied() &&
          !isUsingToilet &&
          !isTakingBath &&
          !nearToilet &&
          Math.hypot(p.x - interior.bathStandPos.x, p.z - interior.bathStandPos.z) < 1.65;
        let closestDiningSeat = -1;
        if (currentCottageIsKitchen && playerDiningSeatIndex < 0 && !nearClockDoor) {
          const founderDiningSeat = founderIndoor.getFounderDiningSeatIndex();
          const extraCompanionSeats = founderIndoor.getExtraKitchenCompanionSeats();
          let bestDist = 2.15;
          for (const seat of interior.diningSeats) {
            if (seat.index === founderDiningSeat) continue;
            if (extraCompanionSeats.includes(seat.index)) continue;
            if (kitchenNpcDiners.some((d) => d.seatIndex === seat.index)) continue;
            const d = Math.hypot(p.x - seat.seatPos.x, p.z - seat.seatPos.z);
            if (d < bestDist) {
              bestDist = d;
              closestDiningSeat = seat.index;
            }
          }
        }
        nearDiningSeatIndex = closestDiningSeat;
        nearIndoorExit =
          !isSleeping &&
          !isRunningTreadmill &&
          !isSittingOnSofa &&
          !isUsingMacbook &&
          playerDiningSeatIndex < 0 &&
          !isUsingToilet &&
          !isTakingBath &&
          !nearBed &&
          !nearTreadmill &&
          !nearMacbook &&
          !nearSofa &&
          !nearTv &&
          !nearClockDoor &&
          !nearToilet &&
          !nearBathtub &&
          nearDiningSeatIndex < 0 &&
          interior.isOnExitMat(p);
        if (
          prevNearBed !== nearBed ||
          prevNearTreadmill !== nearTreadmill ||
          prevNearMacbook !== nearMacbook ||
          prevNearSofa !== nearSofa ||
          prevNearTv !== nearTv ||
          prevNearDining !== nearDiningSeatIndex ||
          prevNearClockDoor !== nearClockDoor ||
          prevNearToilet !== nearToilet ||
          prevNearBathtub !== nearBathtub ||
          prevNearExit !== nearIndoorExit
        ) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle(
          'hidden',
          !(
            isSleeping ||
            isRunningTreadmill ||
            isSittingOnSofa ||
            isUsingMacbook ||
            playerDiningSeatIndex >= 0 ||
            isUsingToilet ||
            isTakingBath ||
            nearBed ||
            nearTreadmill ||
            nearMacbook ||
            nearSofa ||
            nearTv ||
            nearClockDoor ||
            nearToilet ||
            nearBathtub ||
            nearDiningSeatIndex >= 0 ||
            nearIndoorExit ||
            (currentCottageIsBathroom && bathroomShower.isOccupied())
          )
        );

        // Coordinate seated back-and-forth chatter whenever 2+ bunnies sit together indoors (living room sofa / kitchen dining table)!
        const indoorSeatedGroups: SeatedGroup[] = [];
        if (currentCottageIsLiving) {
          const livingSeated: RabbitActor[] = [];
          if (isSittingOnSofa || isUsingMacbook) livingSeated.push(activeActor);
          if (sofaNpcWatchingTv && sofaNpcIndex >= 0) livingSeated.push(rabbits[sofaNpcIndex]);
          if (macbookNpcUsing && macbookNpcIndex >= 0) livingSeated.push(rabbits[macbookNpcIndex]);
          if (livingSeated.length >= 2) {
            indoorSeatedGroups.push({
              groupId: 'cottageSofa',
              kind: 'cottageSofa',
              members: livingSeated,
            });
          }
        } else if (currentCottageIsKitchen && !founderIndoor.isPlayerInSameRoom()) {
          const diningSeated: RabbitActor[] = [];
          if (playerDiningSeatIndex >= 0) diningSeated.push(activeActor);
          for (const diner of kitchenNpcDiners) {
            diningSeated.push(rabbits[diner.rabbitIndex]);
          }
          if (diningSeated.length >= 2) {
            indoorSeatedGroups.push({
              groupId: 'cottageDining',
              kind: 'cottageDining',
              members: diningSeated,
            });
          }
        }
        seatedChatter.update(dt, indoorSeatedGroups, activeActor, isIndoorTalking);

        if (sofaNpcWatchingTv && sofaNpcIndex >= 0) {
          const chloe = rabbits[sofaNpcIndex];
          chloe.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            sitting: true,
          });
          if (!seatedChatter.isInSeatedGroup(chloe)) {
            sofaNpcLineTimer -= dt;
            if (sofaNpcLineTimer <= 0 && interior.isTvOn()) {
              const tvLines = t().cottage.giantBTvLines;
              const line = tvLines[sofaNpcLineIndex % tvLines.length];
              sofaNpcLineIndex = (sofaNpcLineIndex + 1) % tvLines.length;
              chloe.dialogueCloud.showTemporaryLine(line, 4.4);
              sofaNpcLineTimer = 6.5 + Math.random() * 3.5;
            }
          }
          chloe.dialogueCloud.deferRandomLine(2.5, true);
          chloe.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        }

        if (macbookNpcUsing && macbookNpcIndex >= 0) {
          const rose = rabbits[macbookNpcIndex];
          rose.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            sitting: true,
            typing: true,
          });
          if (!seatedChatter.isInSeatedGroup(rose)) {
            macbookNpcLineTimer -= dt;
            if (macbookNpcLineTimer <= 0) {
              const mbLines = t().cottage.roseMacbookLines;
              if (mbLines.length > 0) {
                const line = mbLines[macbookNpcLineIndex % mbLines.length];
                macbookNpcLineIndex = (macbookNpcLineIndex + 1) % mbLines.length;
                rose.dialogueCloud.showTemporaryLine(line, 4.4);
              }
              macbookNpcLineTimer = 6.8 + Math.random() * 3.8;
            }
          }
          rose.dialogueCloud.deferRandomLine(2.5, true);
          rose.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        }

        if (currentCottageIsKitchen && kitchenNpcDiners.length > 0) {
          const dinerLineMap = t().cottage.kitchenDinerLines;
          const founderLeadingKitchen = founderIndoor.isPlayerInSameRoom();
          for (const diner of kitchenNpcDiners) {
            const bunny = rabbits[diner.rabbitIndex];
            const wf = founderIndoor.getWeirdFaceForActor(bunny);
            bunny.doll.updateAnimation({
              dt,
              elapsed,
              speed: 0,
              maxSpeed: 4.5,
              verticalVelocity: 0,
              isGrounded: true,
              justLanded: false,
              sitting: true,
              eating: wf === 'none',
              weirdFace: wf,
              dizzy: wf !== 'none' ? 0.18 : 0,
            });
            if (!founderLeadingKitchen && !seatedChatter.isInSeatedGroup(bunny)) {
              diner.lineTimer -= dt;
              if (diner.lineTimer <= 0) {
                const lines = dinerLineMap[bunny.doll.config.id] ?? dinerLineMap.heartie ?? [];
                if (lines.length > 0) {
                  const line = lines[diner.lineIndex % lines.length];
                  diner.lineIndex = (diner.lineIndex + 1) % lines.length;
                  bunny.dialogueCloud.showTemporaryLine(line, 4.2);
                }
                diner.lineTimer = 6.2 + Math.random() * 4.2;
              }
            }
            bunny.dialogueCloud.deferRandomLine(2.5, true);
            bunny.dialogueCloud.update(dt, elapsed, false, 0, false, false, founderLeadingKitchen);
          }
        }

        if (playerFounderGreetCloudTimer > 0) {
          playerFounderGreetCloudTimer = Math.max(0, playerFounderGreetCloudTimer - dt);
        }
        const kitchenSeatedNpcActors = currentCottageIsKitchen
          ? kitchenNpcDiners.map((d) => rabbits[d.rabbitIndex])
          : [];
        founderIndoor.updateIndoor(
          dt,
          elapsed,
          isNight,
          kitchenSeatedNpcActors,
          activeActor,
          currentCottageIsKitchen && playerDiningSeatIndex >= 0
        );
        founderIndoor.updateSchedule(dt, founderPatrolEvent.isActive());
        if (currentCottageIsBathroom) {
          bathroomShower.updateBathroom(dt, elapsed, p, isNight);
        } else {
          if (currentCottageIsKitchen) {
            bathroomShower.updateKitchenWalkout(dt, elapsed, isNight);
          }
          bathroomShower.updateSchedule(dt);
        }

        const isNearIndoorFounder =
          !isIndoorTalking &&
          !isSleeping &&
          !isRunningTreadmill &&
          !isSittingOnSofa &&
          !isUsingMacbook &&
          founderIndoor.isPlayerNearFounder(p);
        if (
          isNearIndoorFounder !== nearTalkFounder ||
          nearTalkRabbit !== null ||
          nearTalkLeung ||
          nearTalkLeungDialogue
        ) {
          nearTalkFounder = isNearIndoorFounder;
          nearTalkRabbit = null;
          nearTalkLeung = false;
          nearTalkLeungDialogue = false;
          updateTalkHudText();
        }
        talkPromptEl.classList.toggle('hidden', !nearTalkFounder || isIndoorTalking);

        const showPlayerIndoorCloud =
          seatedChatter.isPlayerSpeaking(activeActor) ||
          playerFounderGreetCloudTimer > 0 ||
          (currentCottageIsKitchen &&
            playerDiningSeatIndex >= 0 &&
            founderIndoor.isPlayerInSameRoom());
        if (showPlayerIndoorCloud) {
          activeActor.dialogueCloud.deferRandomLine(2.5, true);
        }
        activeActor.dialogueCloud.update(
          dt,
          elapsed,
          !showPlayerIndoorCloud,
          0,
          false,
          false,
          showPlayerIndoorCloud
        );

        if (currentCottageIsKitchen && kitchenChefCooking && kitchenChefIndex >= 0) {
          const chef = rabbits[kitchenChefIndex];
          chef.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            cooking: true,
          });
          kitchenChefLineTimer -= dt;
          if (kitchenChefLineTimer <= 0) {
            const cookLines = t().cottage.kitchenCookLines;
            const line = cookLines[kitchenChefLineIndex % cookLines.length];
            kitchenChefLineIndex = (kitchenChefLineIndex + 1) % cookLines.length;
            chef.dialogueCloud.showTemporaryLine(line, 4.4);
            kitchenChefLineTimer = 6.0 + Math.random() * 3.8;
          }
          chef.dialogueCloud.deferRandomLine(2.5, true);
          chef.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        }

        if (isLockBackMode) {
          followCamera.followBackYaw(activeActor.doll.root.rotation.y, dt);
        }
        followCamera.update(p, dt, true);
        interior.update(dt, elapsed, isSleeping, camera.position);
        renderer.render(scene, camera);
        recordVisibleDialogueClouds();
        return;
      }
      if (isLockBackMode) {
        followCamera.followBackYaw(activeActor.doll.root.rotation.y, dt);
      }
      followCamera.update(p, dt, true);
      renderer.render(scene, camera);
      recordVisibleDialogueClouds();
      return;
    }

    if (npcStallCrashCooldown > 0) {
      npcStallCrashCooldown = Math.max(0, npcStallCrashCooldown - dt);
    }

    // Moving cars & bus can snap lampposts and smash 聖誕兔's Christmas stall before collision pushback
    processVehicleWorldImpacts(heavyVehicleImpactSpecs, village, dt, () => {
      npcCarStallTarget = false;
      npcBusStallTarget = false;
      npcStallCrashCooldown = 180 + Math.random() * 90;
      stallEvent.trigger(rabbits[activeIndex], (actor) => {
        activityLeases.forceCancelAll(actor.doll.config.id);
        boatReturn.cancel(actor);
        lampRepair.cancel(actor);
        bbqReplace.cancel(actor);
      });
    });

    // Autonomous NPC car driving when player isn't driving the Toyota Aygo
    if (!(isDriving && drivenCarKind === 'car')) {
      if (npcDriver) {
        npcDriveTimer -= dt;
        npcHonkTimer -= dt;
        if (npcDriveTimer <= 0) {
          // Gently brake the car to a near-stop before hopping out so the bunny won't get run over!
          car.update(dt, false, village.colliders);
          if (Math.abs(car.speed) < 0.9) {
            ejectNpcDriver();
          }
        } else if (npcCarReturningToPark) {
          const valet = getValetReturnWaypoint(
            'car',
            car.root.position,
            car.root.rotation.y,
            CAR_LOOP_WAYPOINTS,
            npcWaypointIndex
          );
          npcWaypointIndex = valet.nextLoopIdx;
          if (valet.nearBay) {
            car.speed = 0;
            snapVehicleToParkingBay('car');
            const pLines = t().car.valetParkedLines;
            npcDriver.dialogueCloud.showTemporaryLine(
              pLines[Math.floor(Math.random() * pLines.length)],
              4.2
            );
            ejectNpcDriver();
          } else if (valet.reverse) {
            car.updateAutonomousReverse(dt, valet.target, valet.parkYaw, village.colliders);
          } else {
            car.updateAutonomous(dt, valet.target, village.colliders, false);
          }
        } else {
          const carRoute = npcCarReckless ? TOWN_CENTER_RECKLESS_WAYPOINTS : CAR_LOOP_WAYPOINTS;
          npcWaypointIndex = npcWaypointIndex % carRoute.length;
          const wp = carRoute[npcWaypointIndex];
          if (Math.hypot(wp.x - car.root.position.x, wp.z - car.root.position.z) < 3.0) {
            npcWaypointIndex = (npcWaypointIndex + 1) % carRoute.length;
          }
          let shouldHonk = false;
          if (npcHonkTimer <= 0) {
            shouldHonk = true;
            npcHonkTimer = npcCarReckless ? 2.2 + Math.random() * 1.8 : 3.5 + Math.random() * 3.0;
            const lines = npcCarReckless ? t().car.recklessDriveLines : t().car.npcDriveLines;
            npcDriver.dialogueCloud.showTemporaryLine(
              lines[Math.floor(Math.random() * lines.length)],
              4.0
            );
          }
          if (npcCarStallTarget) {
            const distStall = Math.hypot(
              STALL_CRASH_WAYPOINT.x - car.root.position.x,
              STALL_CRASH_WAYPOINT.z - car.root.position.z
            );
            if (!village.christmasStall.canSmash() || distStall < 2.2) {
              npcCarStallTarget = false;
            }
          }
          const carTargetWp = npcCarStallTarget ? STALL_CRASH_WAYPOINT : carRoute[npcWaypointIndex];
          if (shouldHonk && !isIndoors) {
            const prox = vehicleAudioSystem.computeProximity(
              activeActor.doll.root.position.x,
              activeActor.doll.root.position.z,
              car.root.position.x,
              car.root.position.z,
              false
            );
            vehicleAudioSystem.playCarHorn(prox, false);
          }
          car.updateAutonomous(dt, carTargetWp, village.colliders, shouldHonk);
        }
      } else {
        car.update(dt, false, village.colliders);
        npcDriveCooldown -= dt;
        if (npcDriveCooldown <= 0 && !isSeatReservedOrTaken('car', 'driver', -1)) {
          // 60% chance: 大B (heartie) heads out to drive an away-from-lot car back to the parking lot!
          let candidate: RabbitActor | null = null;
          if (isVehicleAwayFromParking('car') && isHeartieFreeForValet() && Math.random() < 0.6) {
            candidate = heartieActor;
          } else {
            // Pick a nearby free non-controlled bunny to walk over and hop in!
            let bestDist = Infinity;
            for (let i = 0; i < rabbits.length; i++) {
              if (i === activeIndex) continue;
              const r = rabbits[i];
              if (r.staysAtHome || r.indoorRoom !== null || r.isWalkingToIndoorDoor || r.photoPoseActive || r.chapelDutyActive || r.talkingToPlayer || r.giftingWithPlayer || r.giftReactionTimer > 0) continue;
              if (
                r.interactionMode !== 'none' ||
                r.inRingMatch ||
                r.bbqState !== 'none' ||
                r.isNpcBiking ||
                r.isOnBus ||
        r.isOnOutdoorRide ||
                r.isRepairingLamp ||
                r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.clothingStallServingPlayer ||
                r.vehicleTransition
              )
                continue;
              const d = r.doll.root.position.distanceTo(car.root.position);
              if (d < bestDist) {
                bestDist = d;
                candidate = r;
              }
            }
          }
          if (candidate) {
            startNpcDriver(candidate);
          } else {
            npcDriveCooldown = 3.0;
          }
        }
      }
    } else {
      car.update(
        dt,
        true,
        village.colliders,
        () => {
          honkBannerTimer = 1.4;
          updateCarHudText();
          vehicleAudioSystem.playCarHorn(1.0, true);
        },
        vehicleTouchInput,
        isLockBackMode
      );
    }

    // Drivable Open-Top Lamborghini Roadster (adaptive seat for 巨B, 吊頸兔 & all bunnies!)
    if (!balloonCouple.isCoupleDrivingLambo()) {
      lambo.update(
        dt,
        isDriving && drivenCarKind === 'lambo',
        village.colliders,
        () => {
          honkBannerTimer = 1.4;
          updateCarHudText();
          vehicleAudioSystem.playCarHorn(1.0, true);
        },
        vehicleTouchInput,
        isLockBackMode
      );
    }

    if (honkBannerTimer > 0) {
      honkBannerTimer = Math.max(0, honkBannerTimer - dt);
      if (honkBannerTimer === 0) {
        updateCarHudText();
      }
    }

    // Autonomous NPC cycling when player isn't riding the bike
    if (!isBiking) {
      if (npcBiker) {
        npcBikeTimer -= dt;
        npcBellTimer -= dt;
        if (npcBikeTimer <= 0) {
          bike.update(dt, false, village.colliders);
          if (Math.abs(bike.speed) < 0.8) {
            ejectNpcBiker();
          }
        } else if (npcBikeReturningToPark) {
          const valet = getValetReturnWaypoint(
            'bike',
            bike.root.position,
            bike.root.rotation.y,
            CAR_LOOP_WAYPOINTS,
            npcBikeWaypointIdx
          );
          npcBikeWaypointIdx = valet.nextLoopIdx;
          if (valet.nearBay) {
            bike.speed = 0;
            snapVehicleToParkingBay('bike');
            const pLines = t().car.valetParkedLines;
            npcBiker.dialogueCloud.showTemporaryLine(
              pLines[Math.floor(Math.random() * pLines.length)],
              4.2
            );
            ejectNpcBiker();
          } else if (valet.reverse) {
            bike.updateAutonomousReverse(dt, valet.target, valet.parkYaw, village.colliders);
          } else {
            bike.updateAutonomous(dt, valet.target, village.colliders, false);
          }
        } else {
          const wp = BIKE_LOOP_WAYPOINTS[npcBikeWaypointIdx];
          if (Math.hypot(wp.x - bike.root.position.x, wp.z - bike.root.position.z) < 2.6) {
            npcBikeWaypointIdx = (npcBikeWaypointIdx + 1) % BIKE_LOOP_WAYPOINTS.length;
          }
          let ringBell = false;
          if (npcBellTimer <= 0) {
            ringBell = true;
            npcBellTimer = 3.5 + Math.random() * 3.0;
            const lines = t().bike.npcRideLines;
            npcBiker.dialogueCloud.showTemporaryLine(
              lines[Math.floor(Math.random() * lines.length)],
              4.0
            );
          }
          if (ringBell && !isIndoors) {
            const prox = vehicleAudioSystem.computeProximity(
              activeActor.doll.root.position.x,
              activeActor.doll.root.position.z,
              bike.root.position.x,
              bike.root.position.z,
              false
            );
            vehicleAudioSystem.playBikeBell(prox, false);
          }
          bike.updateAutonomous(dt, BIKE_LOOP_WAYPOINTS[npcBikeWaypointIdx], village.colliders, ringBell);
        }
      } else {
        bike.update(dt, false, village.colliders);
        npcBikeCooldown -= dt;
        if (npcBikeCooldown <= 0 && !isSeatReservedOrTaken('bike', 'driver', -1)) {
          let candidate: RabbitActor | null = null;
          if (isVehicleAwayFromParking('bike') && isHeartieFreeForValet() && Math.random() < 0.6) {
            candidate = heartieActor;
          } else {
            let bestDist = Infinity;
            for (let i = 0; i < rabbits.length; i++) {
              if (i === activeIndex) continue;
              const r = rabbits[i];
              if (r.staysAtHome || r.indoorRoom !== null || r.isWalkingToIndoorDoor || r.photoPoseActive || r.chapelDutyActive || r.talkingToPlayer || r.giftingWithPlayer || r.giftReactionTimer > 0) continue;
              if (
                r.interactionMode !== 'none' ||
                r.inRingMatch ||
                r.bbqState !== 'none' ||
                r.isNpcDriving ||
                r.isOnBus ||
        r.isOnOutdoorRide ||
                r.isRepairingLamp ||
                r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
        r.clothingStallServingPlayer ||
                r.vehicleTransition
              )
                continue;
              const d = r.doll.root.position.distanceTo(bike.root.position);
              if (d < bestDist) {
                bestDist = d;
                candidate = r;
              }
            }
          }
          if (candidate) {
            startNpcBiker(candidate);
          } else {
            npcBikeCooldown = 3.0;
          }
        }
      }
    } else {
      bike.update(
        dt,
        true,
        village.colliders,
        () => {
          bellBannerTimer = 1.4;
          updateBikeHudText();
          vehicleAudioSystem.playBikeBell(1.0, true);
        },
        vehicleTouchInput,
        isLockBackMode
      );
    }

    if (bellBannerTimer > 0) {
      bellBannerTimer = Math.max(0, bellBannerTimer - dt);
      if (bellBannerTimer === 0) {
        updateBikeHudText();
      }
    }

    // Autonomous NPC Tour Bus trips when player isn't driving the bus
    if (playerBusRole !== 'driver') {
      if (npcBusDriver) {
        // Keep the tour going continuously while the player is relaxing in a passenger seat!
        if (playerBusRole === 'passenger') {
          npcBusTimer = Math.max(npcBusTimer, 8.0);
        } else {
          npcBusTimer -= dt;
        }
        npcBusHonkTimer -= dt;
        if (npcBusTimer <= 0) {
          bus.update(dt, false, village.colliders);
          if (Math.abs(bus.speed) < 0.85) {
            ejectNpcBusTour();
          }
        } else if (npcBusReturningToPark && playerBusRole !== 'passenger') {
          const valet = getValetReturnWaypoint(
            'bus',
            bus.root.position,
            bus.root.rotation.y,
            BUS_LOOP_WAYPOINTS,
            npcBusWaypointIdx
          );
          npcBusWaypointIdx = valet.nextLoopIdx;
          if (valet.nearBay) {
            bus.speed = 0;
            snapVehicleToParkingBay('bus');
            const pLines = t().car.valetParkedLines;
            npcBusDriver.dialogueCloud.showTemporaryLine(
              pLines[Math.floor(Math.random() * pLines.length)],
              4.2
            );
            ejectNpcBusTour();
          } else if (valet.reverse) {
            bus.updateAutonomousReverse(dt, valet.target, valet.parkYaw, village.colliders);
          } else {
            bus.updateAutonomous(dt, valet.target, village.colliders, false);
          }
        } else {
          const busRoute = npcBusReckless ? TOWN_CENTER_RECKLESS_WAYPOINTS : BUS_LOOP_WAYPOINTS;
          npcBusWaypointIdx = npcBusWaypointIdx % busRoute.length;
          const wp = busRoute[npcBusWaypointIdx];
          if (Math.hypot(wp.x - bus.root.position.x, wp.z - bus.root.position.z) < 3.4) {
            npcBusWaypointIdx = (npcBusWaypointIdx + 1) % busRoute.length;
          }
          let shouldHonk = false;
          if (npcBusHonkTimer <= 0) {
            shouldHonk = true;
            npcBusHonkTimer = npcBusReckless ? 2.6 + Math.random() * 1.8 : 4.2 + Math.random() * 3.0;
            if (npcBusReckless) {
              const rLines = t().car.recklessDriveLines;
              npcBusDriver.dialogueCloud.showTemporaryLine(
                rLines[Math.floor(Math.random() * rLines.length)],
                3.8
              );
            } else {
              const npcPax = busPassengerSeats.filter((p): p is RabbitActor => p !== null && p !== activeActor);
              if (npcPax.length > 0) {
                const p = npcPax[Math.floor(Math.random() * npcPax.length)];
                const lines = t().bus.passengerLines;
                p.dialogueCloud.showTemporaryLine(lines[Math.floor(Math.random() * lines.length)], 3.8);
              }
            }
          }
          if (npcBusStallTarget) {
            const distStall = Math.hypot(
              STALL_CRASH_WAYPOINT.x - bus.root.position.x,
              STALL_CRASH_WAYPOINT.z - bus.root.position.z
            );
            if (!village.christmasStall.canSmash() || distStall < 2.5) {
              npcBusStallTarget = false;
            }
          }
          const busTargetWp = npcBusStallTarget ? STALL_CRASH_WAYPOINT : busRoute[npcBusWaypointIdx];
          if (shouldHonk && !isIndoors) {
            const isOnBus = playerBusRole === 'passenger';
            const prox = vehicleAudioSystem.computeProximity(
              activeActor.doll.root.position.x,
              activeActor.doll.root.position.z,
              bus.root.position.x,
              bus.root.position.z,
              isOnBus
            );
            vehicleAudioSystem.playBusHorn(prox, isOnBus);
          }
          bus.updateAutonomous(dt, busTargetWp, village.colliders, shouldHonk);
        }
      } else {
        bus.update(dt, false, village.colliders);
        npcBusCooldown -= dt;
        if ((npcBusCooldown <= 0 || playerBusRole === 'passenger') && !isSeatReservedOrTaken('bus', 'driver', -1)) {
          let candidate: RabbitActor | null = null;
          if (
            playerBusRole !== 'passenger' &&
            isVehicleAwayFromParking('bus') &&
            isHeartieFreeForValet() &&
            Math.random() < 0.6
          ) {
            candidate = heartieActor;
          } else {
            let bestDist = Infinity;
            for (let i = 0; i < rabbits.length; i++) {
              if (i === activeIndex) continue;
              const r = rabbits[i];
              if (r.staysAtHome || r.indoorRoom !== null || r.isWalkingToIndoorDoor || r.photoPoseActive || r.chapelDutyActive || r.talkingToPlayer || r.giftingWithPlayer || r.giftReactionTimer > 0) continue;
              if (
                r.interactionMode !== 'none' ||
                r.inRingMatch ||
                r.bbqState !== 'none' ||
                r.isNpcDriving ||
                r.isNpcBiking ||
                r.isOnBus ||
        r.isOnOutdoorRide ||
                r.isRepairingLamp ||
                r.isReplacingBbqFood ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInFounderPatrolEvent ||
                r.vehicleTransition
              )
                continue;
              const d = r.doll.root.position.distanceTo(bus.root.position);
              if (d < bestDist) {
                bestDist = d;
                candidate = r;
              }
            }
          }
          if (candidate) {
            startNpcBusTour(candidate);
          } else {
            npcBusCooldown = 4.0;
          }
        }
      }
    } else {
      bus.update(
        dt,
        true,
        village.colliders,
        () => {
          busHonkTimer = 1.4;
          updateBusHudText();
          vehicleAudioSystem.playBusHorn(1.0, true);
        },
        vehicleTouchInput,
        isLockBackMode
      );
    }

    const audioCar = isDriving && drivenCarKind === 'lambo' ? lambo : car;
    vehicleAudioSystem.update(dt, {
      isIndoors,
      listenerX: activeActor.doll.root.position.x,
      listenerZ: activeActor.doll.root.position.z,
      car: {
        x: audioCar.root.position.x,
        z: audioCar.root.position.z,
        speed: audioCar.speed,
        active: isDriving || npcDriver !== null,
        isPlayer: isDriving,
      },
      bus: {
        x: bus.root.position.x,
        z: bus.root.position.z,
        speed: bus.speed,
        active: playerBusRole === 'driver' || npcBusDriver !== null,
        isPlayer: playerBusRole !== 'none',
      },
      bike: {
        x: bike.root.position.x,
        z: bike.root.position.z,
        speed: bike.speed,
        active: isBiking || npcBiker !== null,
        isPlayer: isBiking,
      },
    });

    if (busHonkTimer > 0) {
      busHonkTimer = Math.max(0, busHonkTimer - dt);
      if (busHonkTimer === 0) {
        updateBusHudText();
      }
    }

    if (playerSlideCooldown > 0) {
      playerSlideCooldown = Math.max(0, playerSlideCooldown - dt);
    }

    dialogueBox.update(dt);
    const isTalking = dialogueBox.isOpen();
    const isGifting = giftPicker.isOpen();
    if (boats.available && !dojoRaidEvent.isActive()) {
      boatCooldown -= dt;
      if (boatCooldown <= 0) {
        const pool = rabbits.filter(
          (r) =>
            isActorFreeToGoIndoors(r) &&
            r.isGrounded &&
            !boatReturn.isActiveFor(r) &&
            !r.isInHomeGathering &&
            !r.isInBandShowEvent &&
            !r.isInLeungKickEvent
        );
        if (pool.length && boats.inviteFromPool(pool)) {
          boatCooldown = 12 + Math.random() * 14;
        } else {
          boatCooldown = 4;
        }
      }
    }
    boats.updateVisitors(dt, elapsed, (actor, x, z) => {
      const speed = stepRabbitTowardTarget(actor, x, z, 5, dt, 7, village.colliders);
      const p = actor.doll.root.position;
      p.y = getTerrainHeight(p.x, p.z);
      actor.doll.updateAnimation({ dt, elapsed, speed, maxSpeed: 5,
        verticalVelocity: 0, isGrounded: true, justLanded: false });
    });
    const { thrust, turn, boost } = playerController.rowingInput();
    boats.update(dt, elapsed, thrust, turn, boost);

    if (boats.rowing) {
      playerController.clearQueuedActions();
    } else if (activeActor.vehicleTransition) {
      updateVehicleTransition(activeActor, dt, elapsed);
    } else if (isWeddingPhotoActive) {
      // Player bunny stands still right beside 結B & 婚B, facing the 3D camera!
      const pos = activeActor.doll.root.position;
      activeActor.velocity.set(0, 0, 0);
      const dx = activeActor.photoPoseTarget.x - pos.x;
      const dz = activeActor.photoPoseTarget.z - pos.z;
      const dist = Math.hypot(dx, dz);
      let stepSpeed = 0;

      if (!activeActor.photoPoseArrived && dist > 0.16) {
        const speed = 3.8;
        stepSpeed = speed;
        const step = Math.min(dist, speed * dt);
        pos.x += (dx / dist) * step;
        pos.z += (dz / dist) * step;
        const moveYaw = Math.atan2(dx, dz);
        const diff = Math.atan2(
          Math.sin(moveYaw - activeActor.doll.root.rotation.y),
          Math.cos(moveYaw - activeActor.doll.root.rotation.y)
        );
        activeActor.doll.root.rotation.y += diff * (1 - Math.exp(-12 * dt));
      } else {
        activeActor.photoPoseArrived = true;
        pos.x = THREE.MathUtils.lerp(pos.x, activeActor.photoPoseTarget.x, 1 - Math.exp(-14 * dt));
        pos.z = THREE.MathUtils.lerp(pos.z, activeActor.photoPoseTarget.z, 1 - Math.exp(-14 * dt));
        const diff = Math.atan2(
          Math.sin(photoStageYaw - activeActor.doll.root.rotation.y),
          Math.cos(photoStageYaw - activeActor.doll.root.rotation.y)
        );
        activeActor.doll.root.rotation.y += diff * (1 - Math.exp(-14 * dt));
      }

      const groundY = getTerrainHeight(pos.x, pos.z);
      let justLanded = false;
      if (!activeActor.isGrounded || activeActor.verticalVelocity > 0 || pos.y > groundY + 0.005) {
        activeActor.verticalVelocity -= 22 * dt;
        pos.y += activeActor.verticalVelocity * dt;
        if (pos.y <= groundY) {
          pos.y = groundY;
          activeActor.verticalVelocity = 0;
          activeActor.isGrounded = true;
          justLanded = true;
        }
      } else {
        pos.y = groundY;
      }

      const isCouple = activeActor === brideActor || activeActor === groomActor;
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: stepSpeed,
        maxSpeed: 4.5,
        verticalVelocity: activeActor.verticalVelocity,
        isGrounded: activeActor.isGrounded,
        justLanded,
        expression: activeActor.photoPoseArrived ? (isCouple ? 'blush' : 'happy') : 'happy',
      });
    } else if (isTalking || isGifting) {
      const talkingNpc = isGifting ? giftPicker.getTarget() : dialogueBox.getNpc();
      const talkPos =
        !isGifting && dialogueBox.isTalkingToFounderLeung()
          ? balloonCouple.getLeungGroundPosition()
          : !isGifting && dialogueBox.isTalkingToFounder()
            ? founderPatrolEvent.getFounderPosition()
            : talkingNpc?.doll.root.position ?? null;
      activeActor.velocity.set(0, 0, 0);
      if (talkPos) {
        const dx = talkPos.x - activeActor.doll.root.position.x;
        const dz = talkPos.z - activeActor.doll.root.position.z;
        if (Math.hypot(dx, dz) > 0.05) {
          const targetYaw = Math.atan2(dx, dz);
          const diff = Math.atan2(
            Math.sin(targetYaw - activeActor.doll.root.rotation.y),
            Math.cos(targetYaw - activeActor.doll.root.rotation.y)
          );
          activeActor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
        }
      }
      if (playerChatKickTimer > 0) {
        playerChatKickTimer = Math.max(0, playerChatKickTimer - dt);
      }
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        kungfu: playerChatKickTimer > 0 ? 'kick' : 'none',
        expression: isGifting || playerChatKickTimer > 0 ? 'happy' : undefined,
      });
    } else if (playerSpinnerKnockedTimer > 0) {
      // Player bunny was flung off the merry-go-round — tumble through the air and lie dizzy on the ground!
      playerSpinnerKnockedTimer = Math.max(0, playerSpinnerKnockedTimer - dt);
      const pos = activeActor.doll.root.position;
      pos.x += activeActor.knockVelocity.x * dt;
      pos.z += activeActor.knockVelocity.z * dt;
      const drag = activeActor.isGrounded ? 6.2 : 0.9;
      activeActor.knockVelocity.multiplyScalar(Math.exp(-drag * dt));
      if (activeActor.knockVelocity.lengthSq() < 0.01) {
        activeActor.knockVelocity.set(0, 0, 0);
      }
      resolveCircleCollisions(pos, 0.45, village.colliders);

      const groundY = getTerrainHeight(pos.x, pos.z);
      let justLanded = false;
      if (!activeActor.isGrounded || pos.y > groundY + 0.005) {
        activeActor.verticalVelocity -= SPINNER_GRAVITY * dt;
        pos.y += activeActor.verticalVelocity * dt;
        if (pos.y <= groundY) {
          pos.y = groundY;
          activeActor.verticalVelocity = 0;
          activeActor.isGrounded = true;
          justLanded = true;
        }
      } else {
        pos.y = groundY;
      }
      if (!activeActor.staysAtHome) activeActor.homePos.copy(pos);

      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: activeActor.verticalVelocity,
        isGrounded: activeActor.isGrounded,
        justLanded,
        knockedDown: true,
        dizzy: activeActor.dizzy,
      });
    } else if (playerSpinnerSeatIndex >= 0) {
      // Seated on the spinning merry-go-round!
      syncPlayerToSpinnerSeat(activeActor, dt);
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sitting: true,
        dizzy: activeActor.dizzy,
      });
    } else if (playerSwingSeatIndex >= 0) {
      // Seated on the swinging wooden swing!
      syncActorToSwingSeat(activeActor, playerSwingSeatIndex);
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sitting: true,
      });
    } else if (playerSeesawSeatIndex >= 0) {
      // Seated on the seesaw (or briefly launched airborne by Giant B before landing back!)
      syncActorToSeesawSeat(activeActor, playerSeesawSeatIndex);
      const isSeesawAirborne = activeActor.seesawBounceY > 0.08;
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: isSeesawAirborne ? activeActor.seesawBounceVy : 0,
        isGrounded: !isSeesawAirborne,
        justLanded: false,
        sitting: !isSeesawAirborne,
      });
    } else if (playerPlazaBenchSeatIndex >= 0) {
      // Relaxing (or 訓覺兔 napping!) on the sunny wooden bench in the village plaza!
      if (playerPlazaBenchSleeping) {
        placeActorSleepingOnPlazaBench(activeActor);
      } else {
        placeActorOnPlazaBenchSeat(activeActor, playerPlazaBenchSeatIndex);
        if (activeActor.walkTreatTimer > 0 && activeActor.walkTreatKind !== null) {
          activeActor.walkTreatTimer = Math.max(0, activeActor.walkTreatTimer - dt);
          if (activeActor.walkTreatTimer === 0) {
            cancelRabbitWalkTreat(activeActor);
          }
        }
      }
      const benchWalkTreatProgress =
        !playerPlazaBenchSleeping && activeActor.walkTreatKind !== null && activeActor.walkTreatDuration > 0
          ? 1 - activeActor.walkTreatTimer / activeActor.walkTreatDuration
          : 0;
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sitting: !playerPlazaBenchSleeping,
        sleeping: playerPlazaBenchSleeping,
        walkTreat: playerPlazaBenchSleeping ? null : activeActor.walkTreatKind,
        walkTreatProgress: benchWalkTreatProgress,
      });
    } else if (playerAuroraBedIndex >= 0) {
      // Lying down on the Finnish Aurora Glass Igloo bed at night:
      // Stay in 3rd-person for the first 2.5s so the player sees the bunny tuck in, then switch to 1st-person sky view!
      playerAuroraBedTimer += dt;
      placeActorOnAuroraBed(activeActor, playerAuroraBedIndex);
      activeActor.doll.root.visible = playerAuroraBedTimer < AURORA_FIRST_PERSON_DELAY + 0.35;
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sleeping: true,
      });
    } else if (playerSlidePhase !== 'none') {
      // Player bunny is climbing up the wooden stairs (梯級) and sliding down the pink chute!
      const sp = village.slidePath;
      activeActor.doll.root.rotation.y = sp.slideYaw;
      if (playerSlidePhase === 'climbing') {
        playerSlideProgress += dt / 1.5;
        const p = Math.min(1, playerSlideProgress);
        activeActor.doll.root.position.lerpVectors(sp.stairsBottom, sp.topPlatform, p);
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 3.0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
        });
        if (playerSlideProgress >= 1) {
          playerSlidePhase = 'sliding';
          playerSlideProgress = 0;
        }
      } else {
        playerSlideProgress += dt / 1.05;
        const p = Math.min(1, playerSlideProgress);
        const eased = p * p * (1.8 - 0.8 * p);
        activeActor.doll.root.position.lerpVectors(sp.chuteTop, sp.chuteBottom, eased);
        activeActor.doll.root.position.y -= activeActor.doll.getSeatedRootOffset();
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sliding: true,
        });
        if (playerSlideProgress >= 1) {
          playerSlidePhase = 'none';
          playerSlideProgress = 0;
          playerSlideCooldown = 2.0;
          const landY = getTerrainHeight(
            activeActor.doll.root.position.x,
            activeActor.doll.root.position.z
          );
          if (activeActor.doll.root.position.y < landY) {
            activeActor.doll.root.position.y = landY;
          }
          activeActor.verticalVelocity = 4.5;
          activeActor.isGrounded = false;
        }
      }
    } else if (playerBusRole === 'driver') {
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: Math.abs(bus.speed),
        maxSpeed: 11.5,
        verticalVelocity: bus.verticalVelocity,
        isGrounded: bus.isGrounded,
        justLanded: false,
        driving: true,
      });
    } else if (playerBusRole === 'passenger') {
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: Math.abs(bus.speed),
        maxSpeed: 11.5,
        verticalVelocity: bus.verticalVelocity,
        isGrounded: bus.isGrounded,
        justLanded: false,
        sitting: true,
      });
    } else if (
      isPlayerOnFerrisWheel() ||
      isPlayerOnHotAirBalloon() ||
      isPlayerInProposalGroundWait() ||
      dojoRaidEvent.isActive()
    ) {
      // Riding smoothly inside a London Eye glass capsule, hot air balloon basket, or participating in a story cutscene
    } else if (isDriving) {
      const drivenVehicle = getDrivenCar();
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: Math.abs(drivenVehicle.speed),
        maxSpeed: drivenCarKind === 'lambo' ? 16.5 : 13.5,
        verticalVelocity: drivenVehicle.verticalVelocity,
        isGrounded: drivenVehicle.isGrounded,
        justLanded: false,
        driving: true,
      });
    } else if (isBiking) {
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: Math.abs(bike.speed),
        maxSpeed: 11.0,
        verticalVelocity: bike.verticalVelocity,
        isGrounded: bike.isGrounded,
        justLanded: false,
        biking: true,
      });
    } else if (isFishing && playerPondSpotIndex >= 0) {
      if (playerController.hasMovementInput()) {
        stopFishing();
      } else {
        const spot = village.pondSpots[playerPondSpotIndex];
        activeActor.doll.root.position.x = THREE.MathUtils.lerp(
          activeActor.doll.root.position.x,
          spot.x,
          1 - Math.exp(-10 * dt)
        );
        activeActor.doll.root.position.z = THREE.MathUtils.lerp(
          activeActor.doll.root.position.z,
          spot.z,
          1 - Math.exp(-10 * dt)
        );
        if (!activeActor.isGrounded || activeActor.verticalVelocity > 0 || activeActor.doll.root.position.y > spot.y + 0.005) {
          activeActor.verticalVelocity -= 24 * dt;
          activeActor.doll.root.position.y += activeActor.verticalVelocity * dt;
          if (activeActor.doll.root.position.y <= spot.y) {
            activeActor.doll.root.position.y = spot.y;
            activeActor.verticalVelocity = 0;
            activeActor.isGrounded = true;
          }
        } else {
          activeActor.doll.root.position.y = THREE.MathUtils.lerp(
            activeActor.doll.root.position.y,
            spot.y,
            1 - Math.exp(-12 * dt)
          );
        }
        const pondYaw = Math.atan2(POND_CENTER.x - spot.x, POND_CENTER.z - spot.z);
        const diff = Math.atan2(
          Math.sin(pondYaw - activeActor.doll.root.rotation.y),
          Math.cos(pondYaw - activeActor.doll.root.rotation.y)
        );
        activeActor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
        activeActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: activeActor.verticalVelocity,
          isGrounded: activeActor.isGrounded,
          justLanded: false,
          fishing: true,
          fishingBite: fishingPhase === 'bite',
          fishingReeling: fishingPhase === 'empty' || fishingPhase === 'caught',
        });

        fishingPhaseTimer -= dt;
        if (fishingPhase === 'waiting' && fishingPhaseTimer <= 0) {
          fishingPhase = 'bite';
          fishingPhaseTimer = 3.2;
          const bobberPos = activeActor.doll.getFishingBobberWorldPosition();
          village.spawnPondRipple(
            bobberPos ? bobberPos.x : spot.x + Math.sin(pondYaw) * 1.9,
            bobberPos ? bobberPos.z : spot.z + Math.cos(pondYaw) * 1.9,
            0xffffff,
            2.3
          );
          updatePondHudText();
        } else if (fishingPhase === 'bite' && fishingPhaseTimer <= 0) {
          fishingPhase = 'waiting';
          fishingPhaseTimer = 2.5 + Math.random() * 3.5;
          updatePondHudText();
        } else if ((fishingPhase === 'caught' || fishingPhase === 'empty') && fishingPhaseTimer <= 0) {
          activeActor.doll.setCaughtFishColor(null);
          fishingPhase = 'waiting';
          fishingPhaseTimer = 2.8 + Math.random() * 3.8;
          updatePondHudText();
        }
      }
    } else if (isRoasting && playerBbqSeatIndex >= 0) {
      // Sit cozily on the wooden stool facing the campfire while roasting!
      const seat = village.bbqSeats[playerBbqSeatIndex];
      const sitAlpha = 1 - Math.exp(-12 * dt);
      const targetY = seat.y - activeActor.doll.getSeatedRootOffset();
      activeActor.doll.root.position.x = THREE.MathUtils.lerp(
        activeActor.doll.root.position.x,
        seat.x,
        sitAlpha
      );
      activeActor.doll.root.position.y = THREE.MathUtils.lerp(
        activeActor.doll.root.position.y,
        targetY,
        sitAlpha
      );
      activeActor.doll.root.position.z = THREE.MathUtils.lerp(
        activeActor.doll.root.position.z,
        seat.z,
        sitAlpha
      );
      const fireYaw = Math.atan2(
        village.bbqSpot.x - seat.x,
        village.bbqSpot.z - seat.z
      );
      const diff = Math.atan2(
        Math.sin(fireYaw - activeActor.doll.root.rotation.y),
        Math.cos(fireYaw - activeActor.doll.root.rotation.y)
      );
      activeActor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        roasting: true,
        eating: playerBbqEatTimer > 0,
        eatProgress:
          playerBbqEatTimer > 0 ? 1 - playerBbqEatTimer / PLAYER_BBQ_EAT_DURATION : 0,
        expression: playerBbqEatTimer > 0 ? 'happy' : undefined,
      });
    } else if (playerMulledWineState === 'waiting') {
      // Face the Christmas stall happily while 聖誕兔 pours steaming mulled wine!
      const pos = activeActor.doll.root.position;
      const targetYaw = Math.atan2(CHRISTMAS_STALL.x - pos.x, CHRISTMAS_STALL.z - pos.z);
      const diff = Math.atan2(
        Math.sin(targetYaw - activeActor.doll.root.rotation.y),
        Math.cos(targetYaw - activeActor.doll.root.rotation.y)
      );
      activeActor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
      activeActor.velocity.set(0, 0, 0);
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        expression: 'happy',
      });
      playerMulledWinePourTimer -= dt;
      if (playerMulledWinePourTimer <= 0) {
        playerMulledWineState = 'drinking';
        activeActor.doll.setMulledWineVisible(true);
        inventory.addItem(activeActor.doll.config.id, 'food_mulled_wine', 1);
        if (
          !inventory.hasItemAnywhere(activeActor.doll.config.id, 'head_santa_hat') &&
          Math.random() < 0.3
        ) {
          inventory.addItem(activeActor.doll.config.id, 'head_santa_hat', 1);
          activeActor.dialogueCloud.showTemporaryLine(
            `${t().inventory.rareFoundPrefix}${getItemName('head_santa_hat', getLocale())}`,
            4.2
          );
        } else {
          const lines = t().mulledWine.playerDrinkLines;
          activeActor.dialogueCloud.showTemporaryLine(
            lines[Math.floor(Math.random() * lines.length)],
            4.2
          );
        }
        updateMulledWineHudText();
      }
    } else {
      if (playerSwingPushTimer > 0) {
        playerSwingPushTimer = Math.max(0, playerSwingPushTimer - dt);
      }
      if (playerFounderBotherTimer > 0) {
        playerFounderBotherTimer = Math.max(0, playerFounderBotherTimer - dt);
      }
      if (playerFeedTimer > 0) {
        playerFeedTimer = Math.max(0, playerFeedTimer - dt);
      }
      playerController.update(
        activeActor,
        followCamera.yaw,
        dt,
        elapsed,
        village.colliders,
        false,
        undefined,
        playerSwingPushTimer > 0 || playerFounderBotherTimer > 0,
        playerFeedTimer > 0,
        playerMulledWineState === 'drinking'
      );
    }

    // Active world position (vehicle when riding, rabbit when on foot or mid-transition)
    const onBusAsPlayer = playerBusRole !== 'none';
    const playerBusyTransition = activeActor.vehicleTransition !== null;
    const activePos = onBusAsPlayer
      ? bus.root.position
      : isDriving
        ? getDrivenCar().root.position
        : isBiking
          ? bike.root.position
          : activeActor.doll.root.position;

    // Super-bouncy park trampoline & automatic climb-and-slide when stepping onto the slide stairs!
    if (
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      playerSpinnerSeatIndex === -1 &&
      playerSwingSeatIndex === -1 &&
      playerSeesawSeatIndex === -1 &&
      playerPlazaBenchSeatIndex === -1 &&
      !isPlayerOnFerrisWheel() &&
      playerSpinnerKnockedTimer <= 0
    ) {
      const distToTramp = Math.hypot(
        activePos.x - village.trampolineSpot.x,
        activePos.z - village.trampolineSpot.z
      );
      if (distToTramp < 1.65 && activeActor.isGrounded) {
        activeActor.verticalVelocity = 21.0;
        activeActor.isGrounded = false;
      }

      if (playerSlideCooldown <= 0 && activeActor.isGrounded) {
        const distToStairs = Math.hypot(
          activePos.x - village.slidePath.stairsBottom.x,
          activePos.z - village.slidePath.stairsBottom.z
        );
        if (distToStairs < 1.55) {
          playerSlidePhase = 'climbing';
          playerSlideProgress = 0;
          activeActor.velocity.set(0, 0, 0);
        }
      }
    }

    const onPlaygroundRide =
      boats.rowing ||
      playerSpinnerSeatIndex >= 0 ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerPlazaBenchSeatIndex >= 0 ||
      playerAuroraBedIndex >= 0 ||
      isPlayerOnFerrisWheel() ||
      isPlayerOnHotAirBalloon();

    // Bus proximity prompt
    const distToBus = Math.hypot(
      activePos.x - bus.root.position.x,
      activePos.z - bus.root.position.z
    );
    nearBus =
      !isWeddingPhotoActive &&
      !isTalking &&
      !onBusAsPlayer &&
      !isDriving &&
      !isBiking &&
      !onPlaygroundRide &&
      !playerBusyTransition &&
      distToBus < 4.5;
    busPromptEl.classList.toggle('hidden', isWeddingPhotoActive || isTalking || !(onBusAsPlayer || nearBus));

    // Car & Open-Top Lamborghini proximity prompt
    const distToCar = Math.hypot(
      activePos.x - car.root.position.x,
      activePos.z - car.root.position.z
    );
    const distToLambo = Math.hypot(
      activePos.x - lambo.root.position.x,
      activePos.z - lambo.root.position.z
    );
    const canEnterCarBase =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !onPlaygroundRide &&
      !playerBusyTransition &&
      !nearBus;
    const prevNearCarKind = nearCarKind;
    if (canEnterCarBase && (distToCar < 3.8 || distToLambo < 4.0)) {
      nearCar = true;
      nearCarKind = distToLambo < distToCar && distToLambo < 4.0 ? 'lambo' : distToCar < 3.8 ? 'car' : 'lambo';
    } else {
      nearCar = false;
      nearCarKind = null;
    }
    if (nearCarKind !== prevNearCarKind) {
      updateCarHudText();
    }
    carPromptEl.classList.toggle('hidden', isWeddingPhotoActive || isTalking || !(isDriving || nearCar));

    // Bike proximity prompt
    const distToBike = Math.hypot(
      activePos.x - bike.root.position.x,
      activePos.z - bike.root.position.z
    );
    nearBike =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isBiking &&
      !isDriving &&
      !onBusAsPlayer &&
      !onPlaygroundRide &&
      !playerBusyTransition &&
      !nearCar &&
      !nearBus &&
      distToBike < 3.4;
    bikePromptEl.classList.toggle('hidden', isWeddingPhotoActive || isTalking || !(isBiking || nearBike));

    const canBoard = !isTalking && !isGifting && !isWeddingPhotoActive && !isDriving && !isBiking &&
      !onBusAsPlayer && !onPlaygroundRide && !playerBusyTransition && !nearCar && !nearBike && !nearBus &&
      activeActor.isGrounded && !playerController.isHelicopterToggled() && boats.canBoardNear(activePos);
    const underBridgeNow = boats.rowing && boats.underBridge;
    if (
      canBoard !== nearBoat ||
      showingRowingControls !== boats.rowing ||
      showingUnderBridge !== underBridgeNow
    ) {
      updateBoatHudText();
    }
    nearBoat = canBoard;
    boatPrompt.classList.toggle('hidden', !boats.rowing && !nearBoat);

    // BBQ proximity & cozy roasting state (hidden while riding or next to vehicle)
    const distToBbq = Math.hypot(
      activePos.x - village.bbqSpot.x,
      activePos.z - village.bbqSpot.z
    );
    nearBbq =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !onPlaygroundRide &&
      !playerBusyTransition &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      distToBbq < 4.4;
    if (nearBbq && !prevNearBbq && !isRoasting) {
      syncSelectedBbqFoodForActive(true);
      updateBbqHudText();
    }
    prevNearBbq = nearBbq;
    bbqPromptEl.classList.toggle('hidden', !nearBbq);

    // Christmas stall mulled wine proximity & prompt
    const distToStallFront = Math.hypot(
      activePos.x - CHRISTMAS_STALL.x,
      activePos.z - (CHRISTMAS_STALL.z - 2.6)
    );
    const stallIntact = !village.christmasStall.isBroken();
    if (
      playerMulledWineState !== 'none' &&
      (!stallIntact ||
        isWeddingPhotoActive ||
        isDriving ||
        isBiking ||
        onBusAsPlayer ||
        onPlaygroundRide ||
        isRoasting ||
        isFishing ||
        distToStallFront > 16.0)
    ) {
      stopMulledWine();
    }
    nearMulledWineStall =
      stallIntact &&
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !onPlaygroundRide &&
      !playerBusyTransition &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      distToStallFront < 4.8;
    const showMulledWinePrompt =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !onPlaygroundRide &&
      (nearMulledWineStall || playerMulledWineState !== 'none');
    mulledWinePromptEl.classList.toggle('hidden', !showMulledWinePrompt);
    if (showMulledWinePrompt) {
      mulledWineHudRefreshTimer -= dt;
      if (mulledWineHudRefreshTimer <= 0) {
        mulledWineHudRefreshTimer = 0.35;
        updateMulledWineHudText();
      }
    }

    // Boutique clothing stall proximity & buy-clothes prompt (only when a rabbit is stationed!)
    activeClothingStallSeller = getStationedClothingSeller();
    if (clothingShopModal.isOpen()) {
      if (activeClothingStallSeller && !isWeddingPhotoActive && !isTalking) {
        activeClothingStallSeller.clothingStallServingPlayer = true;
        activeClothingStallSeller.clothingStallTimer = Math.max(
          activeClothingStallSeller.clothingStallTimer,
          6.0
        );
      } else {
        clothingShopModal.close();
      }
    }
    const distToClothingStallFront = Math.hypot(
      activePos.x - CLOTHING_STALL.x,
      activePos.z - (CLOTHING_STALL.z - 2.6)
    );
    nearClothingStall =
      activeClothingStallSeller !== null &&
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !onPlaygroundRide &&
      !playerBusyTransition &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearMulledWineStall &&
      distToClothingStallFront < 4.8;
    const showClothingStallPrompt = nearClothingStall && !clothingShopModal.isOpen();
    clothingStallPromptEl.classList.toggle('hidden', !showClothingStallPrompt);
    if (showClothingStallPrompt) {
      clothingStallHudRefreshTimer -= dt;
      if (clothingStallHudRefreshTimer <= 0) {
        clothingStallHudRefreshTimer = 0.35;
        updateClothingStallHudText();
      }
    }

    // Taiwanese Night Market stalls behind Giant B's house (Balloon Darts & Boba Milk Tea)
    const distToDartStall = Math.hypot(
      activePos.x - village.nightMarket.dartSpot.x,
      activePos.z - village.nightMarket.dartSpot.z
    );
    const distToBobaStall = Math.hypot(
      activePos.x - village.nightMarket.bobaSpot.x,
      activePos.z - village.nightMarket.bobaSpot.z
    );
    const canUseNightMarket =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !onPlaygroundRide &&
      !playerBusyTransition &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearMulledWineStall &&
      !nearClothingStall;
    iceCreamTruck.update(dt, elapsed, rabbits, activeIndex, scene);
    const distToSnowPiano = Math.hypot(
      activePos.x - village.snowPianoSpot.x,
      activePos.z - village.snowPianoSpot.z
    );
    iceCreamTruck.getServingSpotWorld(iceCreamServingPos);
    const distToIceCreamWindow = Math.hypot(
      activePos.x - iceCreamServingPos.x,
      activePos.z - iceCreamServingPos.z
    );
    nearNightMarketDart = canUseNightMarket && distToDartStall < 2.85 && distToDartStall <= distToBobaStall;
    nearNightMarketBoba = canUseNightMarket && !nearNightMarketDart && distToBobaStall < 2.85;
    nearSnowPiano = canUseNightMarket && !nearNightMarketDart && !nearNightMarketBoba && distToSnowPiano < 2.9;
    nearIceCreamTruck =
      canUseNightMarket &&
      iceCreamTruck.isSelling() &&
      !nearNightMarketDart &&
      !nearNightMarketBoba &&
      !nearSnowPiano &&
      distToIceCreamWindow < 3.1;
    const showNightMarketPrompt =
      nearNightMarketDart || nearNightMarketBoba || nearSnowPiano || nearIceCreamTruck;
    nightMarketPromptEl.classList.toggle('hidden', !showNightMarketPrompt);
    if (showNightMarketPrompt) {
      const isZh = getLocale() === 'zh-TW';
      nightMarketActionBtn.textContent = nearNightMarketDart
        ? isZh
          ? '按 E 掟飛鏢射氣球 🎯🎈'
          : 'Press E to Throw Dart 🎯🎈'
        : nearNightMarketBoba
          ? isZh
            ? '按 E 買台式珍珠奶茶 🧋'
            : 'Press E to Buy Boba Milk Tea 🧋'
          : nearSnowPiano
            ? isZh
              ? '按 E 彈雪地三角鋼琴 🎹❄️'
              : 'Press E to Play Snow Piano 🎹❄️'
            : isZh
              ? '按 E 買雪糕車軟雪糕 🍦'
              : 'Press E to Buy Soft-Serve Ice Cream 🍦';
    }

    // Village pond proximity & fishing / duck-feeding prompt
    if (pondToastTimer > 0) {
      pondToastTimer = Math.max(0, pondToastTimer - dt);
      if (pondToastTimer === 0) {
        pondToastText = '';
        updatePondHudText();
      }
    }
    if (playerPondCloudTimer > 0) {
      playerPondCloudTimer = Math.max(0, playerPondCloudTimer - dt);
    }
    if (playerBbqCloudTimer > 0) {
      playerBbqCloudTimer = Math.max(0, playerBbqCloudTimer - dt);
    }
    const distToPond = Math.hypot(
      activePos.x - POND_CENTER.x,
      activePos.z - POND_CENTER.z
    );
    nearPond =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !onPlaygroundRide &&
      !playerBusyTransition &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      (isFishing || distToPond < POND_RADIUS + 3.2);
    pondPromptEl.classList.toggle('hidden', !nearPond);

    // Merry-go-round (氹氹轉) proximity & riding prompt
    const distToSpinner = Math.hypot(
      activePos.x - village.spinner.center.x,
      activePos.z - village.spinner.center.z
    );
    const prevNearSpinner = nearSpinner;
    nearSpinner =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      !onPlaygroundRide &&
      playerSpinnerKnockedTimer <= 0 &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearPond &&
      distToSpinner < 4.0;
    const showSpinnerPrompt =
      !isWeddingPhotoActive && !isTalking && (playerSpinnerSeatIndex >= 0 || nearSpinner);
    if (nearSpinner !== prevNearSpinner) {
      updateSpinnerHudText();
    }
    spinnerPromptEl.classList.toggle('hidden', !showSpinnerPrompt);
    if (!showSpinnerPrompt) {
      isSpinKeyHeld = false;
    }

    // Double wooden swing set (雙人千秋) proximity — sit on empty seat or push an occupied seat from outside!
    const prevSitSwingIdx = nearSitSwingIndex;
    const prevPushSwingIdx = nearPushSwingIndex;
    nearSitSwingIndex = -1;
    nearPushSwingIndex = -1;
    if (
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      playerSpinnerSeatIndex === -1 &&
      playerSwingSeatIndex === -1 &&
      playerSeesawSeatIndex === -1 &&
      playerPlazaBenchSeatIndex === -1 &&
      !isPlayerOnFerrisWheel() &&
      playerSpinnerKnockedTimer <= 0 &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearPond &&
      !nearSpinner
    ) {
      let bestSitDist = 3.9;
      let bestPushDist = 4.1;
      for (const seat of village.swingSet.seats) {
        const d = Math.hypot(activePos.x - seat.restPos.x, activePos.z - seat.restPos.z);
        const occupant = getSwingOccupant(seat.index);
        if (occupant) {
          if (d < bestPushDist) {
            bestPushDist = d;
            nearPushSwingIndex = seat.index;
          }
        } else if (d < bestSitDist) {
          bestSitDist = d;
          nearSitSwingIndex = seat.index;
        }
      }
    }
    const nearSwing = nearSitSwingIndex >= 0 || nearPushSwingIndex >= 0;
    const showSwingPrompt =
      !isWeddingPhotoActive && !isTalking && (playerSwingSeatIndex >= 0 || nearSwing);
    if (nearSitSwingIndex !== prevSitSwingIdx || nearPushSwingIndex !== prevPushSwingIdx) {
      updateSwingHudText();
    }
    swingPromptEl.classList.toggle('hidden', !showSwingPrompt);

    // Pastel seesaw (搖搖板) proximity — sit on an empty seat, press R / Space to pump!
    const prevSitSeesawIdx = nearSitSeesawIndex;
    nearSitSeesawIndex = -1;
    if (
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      playerSpinnerSeatIndex === -1 &&
      playerSwingSeatIndex === -1 &&
      playerSeesawSeatIndex === -1 &&
      playerPlazaBenchSeatIndex === -1 &&
      !isPlayerOnFerrisWheel() &&
      playerSpinnerKnockedTimer <= 0 &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearPond &&
      !nearSpinner &&
      !nearSwing
    ) {
      let bestDist = 3.9;
      for (const seat of village.seesaw.seats) {
        if (getSeesawNpcOccupant(seat.index) !== null) continue;
        const d = Math.hypot(activePos.x - seat.restPos.x, activePos.z - seat.restPos.z);
        if (d < bestDist) {
          bestDist = d;
          nearSitSeesawIndex = seat.index;
        }
      }
    }
    const nearSeesaw = nearSitSeesawIndex >= 0;
    const showSeesawPrompt =
      !isWeddingPhotoActive && !isTalking && (playerSeesawSeatIndex >= 0 || nearSeesaw);
    if (nearSitSeesawIndex !== prevSitSeesawIdx) {
      updateSeesawHudText();
    }
    seesawPromptEl.classList.toggle('hidden', !showSeesawPrompt);

    // Sunny plaza wooden bench (廣場木凳) proximity — sit to chill, or nap lengthwise if 訓覺兔!
    const distToBench = Math.hypot(
      activePos.x - village.plazaBench.center.x,
      activePos.z - village.plazaBench.center.z
    );
    const prevNearPlazaBench = nearPlazaBench;
    nearPlazaBench =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      !onPlaygroundRide &&
      playerSpinnerKnockedTimer <= 0 &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearPond &&
      !nearSpinner &&
      !nearSwing &&
      !nearSeesaw &&
      distToBench < 3.4;
    const showBenchPrompt =
      !isWeddingPhotoActive && !isTalking && (playerPlazaBenchSeatIndex >= 0 || nearPlazaBench);
    if (showBenchPrompt) {
      plazaBenchHudRefreshTimer -= dt;
      if (nearPlazaBench !== prevNearPlazaBench || plazaBenchHudRefreshTimer <= 0) {
        updatePlazaBenchHudText();
        plazaBenchHudRefreshTimer = 0.25;
      }
    } else {
      plazaBenchHudRefreshTimer = 0;
    }
    benchPromptEl.classList.toggle('hidden', !showBenchPrompt);

    // Finnish Aurora Glass Igloo bed proximity (night-only: press E to lie down & watch Northern Lights!)
    const prevNearAuroraBed = nearAuroraBedIndex;
    nearAuroraBedIndex = -1;
    if (
      activeTimeOfDay === 'night' &&
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      !onPlaygroundRide &&
      playerSpinnerKnockedTimer <= 0 &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearPond &&
      !nearSpinner &&
      !nearSwing &&
      !nearSeesaw &&
      !nearPlazaBench
    ) {
      let bestBedDist = 2.85;
      for (let i = 0; i < village.auroraIglooBeds.length; i++) {
        const bed = village.auroraIglooBeds[i];
        const d = Math.hypot(activePos.x - bed.bedCenter.x, activePos.z - bed.bedCenter.z);
        if (d < bestBedDist) {
          bestBedDist = d;
          nearAuroraBedIndex = i;
        }
      }
    }
    const showAuroraBedPrompt =
      !isWeddingPhotoActive &&
      !isTalking &&
      (playerAuroraBedIndex >= 0 || nearAuroraBedIndex >= 0);
    if (nearAuroraBedIndex !== prevNearAuroraBed) {
      updateAuroraBedHudText();
    }
    auroraBedPromptEl.classList.toggle('hidden', !showAuroraBedPrompt);
    if (playerBenchCloudTimer > 0) {
      playerBenchCloudTimer = Math.max(0, playerBenchCloudTimer - dt);
    }
    if (playerBalloonCloudTimer > 0) {
      playerBalloonCloudTimer = Math.max(0, playerBalloonCloudTimer - dt);
    }
    if (playerFounderGreetCloudTimer > 0) {
      playerFounderGreetCloudTimer = Math.max(0, playerFounderGreetCloudTimer - dt);
    }

    // London Eye Ferris Wheel ("兔兔之眼 摩天輪") proximity — board/exit, control speed, or call all rabbits sequentially!
    const distToFerris = Math.min(
      Math.hypot(
        activePos.x - village.londonEye.boardingSpot.x,
        activePos.z - village.londonEye.boardingSpot.z
      ),
      Math.hypot(
        activePos.x - village.londonEye.center.x,
        activePos.z - village.londonEye.center.z
      )
    );
    const prevNearFerris = nearFerrisWheel;
    const playerOnFerris = isPlayerOnFerrisWheel();
    nearFerrisWheel =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      !onPlaygroundRide &&
      playerSpinnerKnockedTimer <= 0 &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearPond &&
      !nearSpinner &&
      !nearSwing &&
      distToFerris < 11.5;
    const showFerrisPrompt =
      !isWeddingPhotoActive && !isTalking && (playerOnFerris || nearFerrisWheel);
    if (nearFerrisWheel !== prevNearFerris) {
      updateFerrisHudText();
    }
    ferrisPromptEl.classList.toggle('hidden', !showFerrisPrompt);

    // Hot Air Balloon Field ("兔兔熱氣球場") proximity — board/exit, ignite/descend, or invite bunnies!
    const distToBalloonField = Math.hypot(
      activePos.x - village.balloonField.center.x,
      activePos.z - village.balloonField.center.z
    );
    const prevNearBalloon = nearBalloonField;
    const playerOnBalloon = isPlayerOnHotAirBalloon();
    nearBalloonField =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      !onPlaygroundRide &&
      playerSpinnerKnockedTimer <= 0 &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearPond &&
      !nearSpinner &&
      !nearSwing &&
      !nearFerrisWheel &&
      distToBalloonField < 15.5;
    const showBalloonPrompt =
      !isWeddingPhotoActive && !isTalking && (playerOnBalloon || nearBalloonField);
    if (nearBalloonField !== prevNearBalloon) {
      updateBalloonHudText();
    }
    balloonPromptEl.classList.toggle('hidden', !showBalloonPrompt);

    // Outdoor Boxing Ring (擂台) "有人踢館" cinematic story button proximity
    const distToBoxingRing = Math.hypot(
      activePos.x - village.boxingRingCenter.x,
      activePos.z - village.boxingRingCenter.z
    );
    nearBoxingRingRaid =
      !isIndoors &&
      !dojoRaidEvent.isActive() &&
      !isProposalCinematicActive() &&
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !onPlaygroundRide &&
      !playerOnFerris &&
      distToBoxingRing < 11.2;
    dojoRaidPromptEl.classList.toggle('hidden', !nearBoxingRingRaid);

    // Boxing Ring Side Stage "相葉雅兔 Band Show" button proximity
    const distToBandBtn = Math.hypot(
      activePos.x - village.bandShowButtonPos.x,
      activePos.z - village.bandShowButtonPos.z
    );
    const distToBandStage = Math.hypot(
      activePos.x - village.boxingStageTopCenter.x,
      activePos.z - village.boxingStageTopCenter.z
    );
    const bandShowRadius = aibaBandShowEvent.isActive() ? 14.5 : 7.8;
    nearBandShowStage =
      !isIndoors &&
      !dojoRaidEvent.isActive() &&
      !isProposalCinematicActive() &&
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !onPlaygroundRide &&
      !playerOnFerris &&
      (distToBandBtn < 5.6 || distToBandStage < bandShowRadius);
    bandShowPromptEl.classList.toggle('hidden', !nearBandShowStage);

    // Cottage front-door proximity (hidden while riding or near vehicle/BBQ)
    let closestDoor: CottageDoorSpot | null = null;
    if (
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !playerBusyTransition &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearPond &&
      !nearSpinner &&
      !nearSwing &&
      !nearSeesaw &&
      !onPlaygroundRide
    ) {
      let bestD = 3.1;
      for (const door of village.cottageDoors) {
        const d = Math.hypot(activePos.x - door.pos.x, activePos.z - door.pos.z);
        if (d < bestD) {
          bestD = d;
          closestDoor = door;
        }
      }
    }
    if (closestDoor !== nearDoor) {
      nearDoor = closestDoor;
      updateCottageHudText();
    }
    cottagePromptEl.classList.toggle('hidden', !nearDoor);

    // Wedding Group Photo proximity (near 結B or 婚B)
    nearWeddingPhoto = false;
    if (
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      playerSpinnerSeatIndex === -1 &&
      playerSwingSeatIndex === -1 &&
      playerSeesawSeatIndex === -1 &&
      playerPlazaBenchSeatIndex === -1 &&
      !isPlayerOnFerrisWheel() &&
      playerSpinnerKnockedTimer <= 0 &&
      !playerBusyTransition &&
      !nearCar &&
      !nearBike &&
      !nearBus &&
      !nearBbq &&
      !nearPond &&
      !nearSpinner &&
      !nearSwing &&
      !nearSeesaw &&
      !nearDoor &&
      brideActor &&
      groomActor
    ) {
      const distBride =
        activeActor === brideActor
          ? Infinity
          : activePos.distanceTo(brideActor.doll.root.position);
      const distGroom =
        activeActor === groomActor
          ? Infinity
          : activePos.distanceTo(groomActor.doll.root.position);
      if (Math.min(distBride, distGroom) < 5.6) {
        nearWeddingPhoto = true;
      }
    }
    photoPromptEl.classList.toggle('hidden', isTalking || isGifting || !(isWeddingPhotoActive || nearWeddingPhoto));

    // Nearby rabbit & founder conversation / switch prompt (shown when on foot)
    if (dialogueBox.isTalkingToFounderLeung() && !balloonCouple.isLeungWaitingAtBalloonField()) {
      dialogueBox.close(true);
    }
    let closestTalkTarget: RabbitActor | null = null;
    let isNearFounder = false;
    let isNearLeung = false;
    let canChatLeung = false;
    if (canPlayerStartTalk()) {
      const founderPos = founderPatrolEvent.getFounderPosition();
      if (founderPos && founderPos.distanceTo(activePos) < 4.0) {
        isNearFounder = true;
      }
      const leungPos = balloonCouple.getLeungGroundPosition();
      if (leungPos) {
        const leungDist = leungPos.distanceTo(activePos);
        if (leungDist < (nearTalkLeung ? 5.0 : 4.2)) {
          isNearLeung = true;
          canChatLeung = balloonCouple.isLeungWaitingAtBalloonField();
        }
      }
      let bestDist = 3.85;
      for (let i = 0; i < rabbits.length; i++) {
        if (i === activeIndex) continue;
        const r = rabbits[i];
        if (!isRabbitAvailableForTalk(r)) {
          continue;
        }
        const d = r.doll.root.position.distanceTo(activePos);
        if (d < bestDist) {
          bestDist = d;
          closestTalkTarget = r;
        }
      }
      // Hysteresis: keep the currently highlighted rabbit locked up to 5.0m so clicking the prompt doesn't miss!
      if (
        !closestTalkTarget &&
        nearTalkRabbit &&
        isRabbitAvailableForTalk(nearTalkRabbit) &&
        nearTalkRabbit.doll.root.position.distanceTo(activePos) < 5.0
      ) {
        closestTalkTarget = nearTalkRabbit;
      }
    }
    if (
      closestTalkTarget !== nearTalkRabbit ||
      isNearFounder !== nearTalkFounder ||
      isNearLeung !== nearTalkLeung ||
      canChatLeung !== nearTalkLeungDialogue
    ) {
      nearTalkRabbit = closestTalkTarget;
      nearTalkFounder = isNearFounder;
      nearTalkLeung = isNearLeung;
      nearTalkLeungDialogue = canChatLeung;
      updateTalkHudText();
    }
    talkPromptEl.classList.toggle(
      'hidden',
      (!nearTalkRabbit && !nearTalkFounder && !nearTalkLeung) || isWeddingPhotoActive || isGifting
    );

    if (isRoasting) {
      if (!nearBbq) {
        stopRoasting();
        stopFishing();
      } else {
        // Gently face the campfire when standing still and roasting
        const speed = Math.hypot(activeActor.velocity.x, activeActor.velocity.z);
        if (speed < 0.25) {
          const fireYaw = Math.atan2(
            village.bbqSpot.x - activePos.x,
            village.bbqSpot.z - activePos.z
          );
          const diff = Math.atan2(
            Math.sin(fireYaw - activeActor.doll.root.rotation.y),
            Math.cos(fireYaw - activeActor.doll.root.rotation.y)
          );
          activeActor.doll.root.rotation.y += diff * (1 - Math.exp(-8 * dt));
        }

        if (playerBbqEatTimer > 0) {
          playerBbqEatTimer = Math.max(0, playerBbqEatTimer - dt);
          if (playerBbqEatTimer === 0) {
            roastElapsed = 0;
            roastReadyShown = false;
            lastCookedBbqItemId = null;
            const rabbitId = activeActor.doll.config.id;
            if (selectedBbqFood === 'fish') {
              if (inventory.getItemCount(rabbitId, 'food_fish_pond') > 0) {
                activeActor.doll.setRoastingFood('fish', peekCaughtFishColor(rabbitId));
                activeActor.doll.setRoastDoneness(0);
              } else {
                stopRoasting();
              }
            } else {
              activeActor.doll.setRoastDoneness(0);
            }
            updateBbqHudText();
          }
        } else {
          roastElapsed += dt;
          if (selectedBbqFood === 'fish') {
            activeActor.doll.setRoastDoneness(Math.min(1, roastElapsed / 2.6));
          }
          if (roastElapsed >= 2.6 && !roastReadyShown) {
            roastReadyShown = true;
            const food = selectedBbqFood;
            const rabbitId = activeActor.doll.config.id;
            if (food === 'fish') {
              inventory.removeItem(rabbitId, 'food_fish_pond', 1);
              shiftCaughtFishColor(rabbitId);
              inventory.addItem(rabbitId, 'food_bbq_fish', 1);
              lastCookedBbqItemId = 'food_bbq_fish';
              showPlayerBbqBubble(
                `${t().bbq.readyPrefix}${getItemName('food_bbq_fish', getLocale())} 🐟🔥`,
                3.6
              );
            } else {
              const bbqItemId = BBQ_FOOD_TO_ITEM_ID[food];
              inventory.addItem(rabbitId, bbqItemId, 1);
              lastCookedBbqItemId = bbqItemId;
              showPlayerBbqBubble(
                `${t().inventory.obtainedPrefix}${getItemName(bbqItemId, getLocale())} 🔥`,
                3.4
              );
            }
            updateBbqHudText();
            updateMulledWineHudText();
            updatePondHudText();
          }
        }
      }
    }

    // Pond callbacks reused per frame to avoid allocations
    updateRabbitInteractions(
      rabbits,
      activeIndex,
      dt,
      village.bbqSpot,
      village.bbqSeats,
      playerBbqSeatIndex,
      village.boxingRingCenter,
      village.parkPlaySpots,
      playerSpinnerSeatIndex >= 0 ? village.spinner.seats[playerSpinnerSeatIndex] : null,
      playerSwingSeatIndex >= 0 ? village.swingSet.seats[playerSwingSeatIndex].seatAnchor : null,
      playerSeesawSeatIndex >= 0 ? village.seesaw.seats[playerSeesawSeatIndex].seatAnchor : null,
      village.pondSpots,
      playerPondSpotIndex,
      mulledWineSpots,
      !village.christmasStall.isBroken(),
      clothingStallSellerSpot,
      clothingStallBrowseSpots,
      village.plazaBench,
      playerPlazaBenchSeatIndex,
      playerPlazaBenchSleeping,
      skyAtmosphere.state.windowFactor,
      isIndoors && currentIndoorKind === 'rabbitHome' ? currentRabbitHomeId : null,
      {
        bobaSpot: village.nightMarket.bobaSpot,
        bobaYaw: village.nightMarket.bobaYaw,
        onBuyBoba: () => village.nightMarket.buyBoba(),
        iceCreamOpen: iceCreamTruck.isSelling(),
        iceCreamSpot: iceCreamServingPos,
        iceCreamYaw: iceCreamTruck.getFaceWindowYaw(),
        iceCreamOperator: iceCreamTruck.getOperator(),
      }
    );

    // Autonomous multi-rabbit home gatherings (chatting, board games, trying on clothes, dessert parties!)
    homeGathering.updateWorld(dt, {
      isPlayerIndoors: isIndoors,
      playerIndoorHomeId: isIndoors && currentIndoorKind === 'rabbitHome' ? currentRabbitHomeId : null,
      activeActor: rabbits[activeIndex],
      isCinematicActive: eventCoordinator.isAnyCinematicActive(),
      colliders: village.colliders,
      plazaBenchStandPos: village.plazaBench.sleepStandPos,
      plazaBenchYaw: village.plazaBench.yaw,
      cancelExtraRoutines: (actor) => {
        activityLeases.forceCancelAll(actor.doll.config.id);
        boatReturn.cancel(actor);
        lampRepair.cancel(actor);
        bbqReplace.cancel(actor);
        balloonFireworks.cancel(actor);
        village.releaseSnowPianoRabbit(actor);
        picnicGathering.releaseActor(actor);
      },
    });

    // Sync occupied & gathering porch badges, HUD gathering pill, and rabbit switcher pills (dirty-checked!)
    for (const spec of RABBIT_HOME_SPECS) {
      const anyInside =
        spec.homeId === 'oilKingsPalace' ||
        rabbits.some(
          (r) => r.homeRoutine === 'atHomeInside' && r.currentHomeTargetId === spec.homeId
        );
      if (lastOccupiedHomes.get(spec.homeId) !== anyInside) {
        lastOccupiedHomes.set(spec.homeId, anyInside);
        village.setRabbitHomeOccupied(spec.homeId, anyInside);
      }
      const gAct = homeGathering.getActivityForHome(spec.homeId);
      if (lastGatheringHomes.get(spec.homeId) !== gAct) {
        lastGatheringHomes.set(spec.homeId, gAct);
        village.setRabbitHomeGathering(spec.homeId, gAct);
      }
    }
    for (let i = 0; i < rabbits.length; i++) {
      const atHome = isRabbitAtHome(rabbits[i]);
      if (lastAtHomeFlags[i] !== atHome) {
        lastAtHomeFlags[i] = atHome;
        pillButtons[i]?.classList.toggle('at-home', atHome);
      }
      const inGathering = rabbits[i].isInHomeGathering;
      if (lastAtGatheringFlags[i] !== inGathering) {
        lastAtGatheringFlags[i] = inGathering;
        pillButtons[i]?.classList.toggle('at-gathering', inGathering);
      }
    }
    const activeG = homeGathering.getActiveGathering();
    const gLocale = getLocale();
    const nextPillKey = activeG ? `${activeG.homeId}:${activeG.activity}:${gLocale}` : 'none';
    if (nextPillKey !== lastGatheringPillKey) {
      lastGatheringPillKey = nextPillKey;
      if (activeG && gatheringPillBtn && gatheringPillLabelEl) {
        const pack = HOME_GATHERING_COPY[gLocale];
        const actCopy = pack.activities[activeG.activity];
        const homeShort =
          gLocale === 'zh-TW' ? activeG.spec.homeNameZh : activeG.spec.homeNameEn;
        gatheringPillLabelEl.textContent = `${homeShort} · ${actCopy.badgeText}`;
        gatheringPillBtn.title = pack.hudPillTooltip;
        gatheringPillBtn.classList.remove('hidden');
      } else {
        gatheringPillBtn?.classList.add('hidden');
      }
    }

    if (dojoRaidEvent.isActive()) {
      lastDojoRaidCam = dojoRaidEvent.update(dt, elapsed);
      syncDojoRaidOverlay();
    }
    if (aibaBandShowEvent.isActive()) {
      aibaBandShowEvent.update(dt, elapsed);
    }

    // Coordinate turn-by-turn seated conversations across ALL outdoor sitting spots!
    const outdoorSeatedGroups: SeatedGroup[] = [];
    const benchSitters: RabbitActor[] = [];
    const bbqSitters: RabbitActor[] = [];
    const swingSitters: RabbitActor[] = [];
    const seesawSitters: RabbitActor[] = [];
    const spinnerSitters: RabbitActor[] = [];
    const busSitters: RabbitActor[] = [];
    if (playerPlazaBenchSeatIndex >= 0 && !playerPlazaBenchSleeping) benchSitters.push(activeActor);
    if (isRoasting) bbqSitters.push(activeActor);
    if (playerSwingSeatIndex >= 0) swingSitters.push(activeActor);
    if (playerSeesawSeatIndex >= 0) seesawSitters.push(activeActor);
    if (playerSpinnerSeatIndex >= 0) spinnerSitters.push(activeActor);
    if (onBusAsPlayer) busSitters.push(activeActor);
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (r.indoorRoom !== null) continue;
      if (r.plazaBenchState === 'sitting') benchSitters.push(r);
      if (r.bbqState === 'roasting' || r.bbqState === 'eating') bbqSitters.push(r);
      if (r.parkState === 'playing' && r.parkSeatObject !== null) {
        if (r.parkSpotKind === 'swing') swingSitters.push(r);
        else if (r.parkSpotKind === 'seesaw') seesawSitters.push(r);
        else if (r.parkSpotKind === 'spinner') spinnerSitters.push(r);
      }
      if (r.isOnBus && !r.vehicleTransition) busSitters.push(r);
    }
    if (benchSitters.length >= 2) {
      outdoorSeatedGroups.push({ groupId: 'plazaBench', kind: 'plazaBench', members: benchSitters });
    }
    if (bbqSitters.length >= 2) {
      outdoorSeatedGroups.push({ groupId: 'bbq', kind: 'bbq', members: bbqSitters });
    }
    if (swingSitters.length >= 2) {
      outdoorSeatedGroups.push({ groupId: 'swing', kind: 'swing', members: swingSitters });
    }
    if (seesawSitters.length >= 2) {
      outdoorSeatedGroups.push({ groupId: 'seesaw', kind: 'seesaw', members: seesawSitters });
    }
    if (spinnerSitters.length >= 2) {
      outdoorSeatedGroups.push({
        groupId: 'spinner',
        kind: 'spinner',
        members: spinnerSitters,
        paused: village.spinner.getSpeed() >= SPINNER_DIZZY_START_SPEED,
      });
    }
    if (busSitters.length >= 2) {
      outdoorSeatedGroups.push({ groupId: 'bus', kind: 'bus', members: busSitters });
    }
    if (ferrisRiders.size >= 2) {
      const ferrisByCap = new Map<number, RabbitActor[]>();
      for (const [rider, st] of ferrisRiders.entries()) {
        if (st.phase !== 'riding') continue;
        let list = ferrisByCap.get(st.capsuleIndex);
        if (!list) {
          list = [];
          ferrisByCap.set(st.capsuleIndex, list);
        }
        list.push(rider);
      }
      const ferrisTurbo = village.londonEye.getSpeedMode() === 'turbo';
      for (const [capIdx, members] of ferrisByCap.entries()) {
        if (members.length < 2) continue;
        const hasProposalPair =
          ferrisProposal.phase !== 'idle' &&
          ((ferrisProposal.bigB !== null && members.includes(ferrisProposal.bigB)) ||
            (ferrisProposal.chunchun !== null && members.includes(ferrisProposal.chunchun)));
        outdoorSeatedGroups.push({
          groupId: `ferris-cap-${capIdx}`,
          kind: 'ferris',
          members,
          paused: ferrisTurbo || hasProposalPair,
        });
      }
    }
    if (balloonRiders.size >= 2) {
      const balloonByIdx = new Map<number, RabbitActor[]>();
      for (const [rider, st] of balloonRiders.entries()) {
        if (st.phase !== 'riding') continue;
        let list = balloonByIdx.get(st.balloonIndex);
        if (!list) {
          list = [];
          balloonByIdx.set(st.balloonIndex, list);
        }
        list.push(rider);
      }
      const coupleBalloonIdx = balloonCouple.getRidingBalloonIndex();
      for (const [bIdx, members] of balloonByIdx.entries()) {
        if (members.length < 2) continue;
        const b = village.balloonField.balloons[bIdx];
        const isDocked = b !== undefined && b.getPhase() === 'docked' && b.getAltitude() < 2.0;
        const balloonChatKind = isDocked
          ? 'hotAirBalloonDocked'
          : isNight
            ? 'hotAirBalloonNight'
            : 'hotAirBalloon';
        const couplePhotoActive =
          coupleBalloonIdx === bIdx &&
          (balloonCouplePhoto.stage !== 'idle' || balloonCinemaCamEnabled);
        outdoorSeatedGroups.push({
          groupId: `balloon-${bIdx}`,
          kind: balloonChatKind,
          members,
          paused: couplePhotoActive,
          spotOnly: true,
          allowBalloonSpecials: !isDocked,
          initialDelayRange: [0.65, 1.35],
          idleGapRange: [1.3, 2.3],
        });
      }
    }
    picnicGathering.update({
      dt,
      elapsed,
      isIndoors,
      isNight,
      isBlockedByEvent: isWeddingPhotoActive || dojoRaidEvent.isActive(),
      activeActor,
      colliders: village.colliders,
      isActorFreeForPicnic: (r) =>
        isActorFreeToGoIndoors(r) &&
        !boatReturn.isActiveFor(r) &&
        !r.isInHomeGathering &&
        !r.isInBandShowEvent &&
        !r.isInLeungKickEvent,
      activeChatTurn: seatedChatter.getActiveConversationTurn('meadowPicnic'),
    });
    const picnicSitters = picnicGathering.getSeatedMembersForChatter(activeActor, isIndoors);
    if (picnicSitters.length >= 2) {
      outdoorSeatedGroups.push({
        groupId: 'meadowPicnic',
        kind: 'picnic',
        members: picnicSitters,
        initialDelayRange: [0.85, 1.85],
        idleGapRange: [2.2, 4.2],
      });
    }

    seatedChatter.update(
      dt,
      outdoorSeatedGroups,
      activeActor,
      isTalking || isWeddingPhotoActive || dojoRaidEvent.isActive()
    );

    indoorOccupancy.update(dt, elapsed, {
      isPlayerIndoors: false,
      playerIndoorRoom: null,
      activeActor,
      isGatheringEventActive: isWeddingPhotoActive || dojoRaidEvent.isActive(),
      colliders: village.colliders,
      canStartGoingIndoors: isActorFreeToGoIndoors,
    });

    for (let i = 0; i < rabbits.length; i++) {
      const isPlayer = i === activeIndex;
      const actor = rabbits[i];
      if (!isPlayer && actor.indoorRoom !== null) {
        actor.doll.root.visible = false;
        actor.dialogueCloud.update(dt, elapsed, true, 999, false, isNight);
        continue;
      }
      if (dojoRaidEvent.isActiveFor(actor)) {
        dojoRaidEvent.updateActor(actor, dt, elapsed);
      } else if (aibaBandShowEvent.isActiveFor(actor)) {
        aibaBandShowEvent.updateActor(actor, dt, elapsed);
      } else if (!isPlayer) {
        if (
          (actor.talkingToPlayer || actor.giftingWithPlayer || actor.giftReactionTimer > 0) &&
          !actor.isNpcDriving &&
          !actor.isNpcBiking &&
          !actor.isOnBus &&
          !actor.isOnOutdoorRide &&
          !actor.vehicleTransition
        ) {
          updateAutonomousRabbit(
            actor,
            dt,
            elapsed,
            village.colliders,
            village.bbqSpot,
            village.slidePath,
            thorScarf.isLightningFor(actor),
            activePos,
            {
              tossDuckFood: village.tossDuckFood,
              spawnPondRipple: village.spawnPondRipple,
            },
            village.plazaBench
          );
        } else if (actor.isWalkingToIndoorDoor && actor.homeRoutine !== 'walkingHome') {
          // Movement & walk animation driven by indoorOccupancy.update
        } else if (actor.vehicleTransition) {
          updateVehicleTransition(actor, dt, elapsed);
        } else if (iceCreamTruck.isActiveFor(actor)) {
          // Movement & driving/selling animation driven exclusively by iceCreamTruck.update
        } else if (actor.isNpcDriving) {
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: Math.abs(car.speed),
            maxSpeed: 10,
            verticalVelocity: car.verticalVelocity,
            isGrounded: car.isGrounded,
            justLanded: false,
            driving: true,
          });
        } else if (actor.isNpcBiking) {
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: Math.abs(bike.speed),
            maxSpeed: 9,
            verticalVelocity: bike.verticalVelocity,
            isGrounded: bike.isGrounded,
            justLanded: false,
            biking: true,
          });
        } else if (actor.isOnBus) {
          const isDriver = actor === npcBusDriver;
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: Math.abs(bus.speed),
            maxSpeed: 10,
            verticalVelocity: bus.verticalVelocity,
            isGrounded: bus.isGrounded,
            justLanded: false,
            driving: isDriver,
            sitting: !isDriver,
          });
        } else if (boatReturn.isActiveFor(actor)) {
          boatReturn.updateActor(actor, dt, elapsed);
        } else if (lampRepair.isActiveFor(actor)) {
          lampRepair.updateActor(actor, dt, elapsed);
        } else if (balloonFireworks.isActiveFor(actor)) {
          balloonFireworks.updateActor(actor, dt, elapsed);
        } else if (bbqReplace.isActiveFor(actor)) {
          bbqReplace.updateActor(actor, dt, elapsed);
        } else if (stallEvent.isActiveFor(actor)) {
          stallEvent.updateActor(actor, dt, elapsed);
        } else if (catwalkEvent.isActiveFor(actor)) {
          catwalkEvent.updateActor(actor, dt, elapsed);
        } else if (founderPatrolEvent.isActiveFor(actor)) {
          founderPatrolEvent.updateActor(actor, dt, elapsed);
        } else if (chiefLecture.isActiveOutdoors() && chiefLecture.isActiveFor(actor)) {
          // Animated & escorted by ChiefLectureEvent outdoors
        } else if (leungShopKickEvent.isActiveFor(actor)) {
          // Animated & launched into the high sky by LeungShopKickEvent
        } else if (actor.isOnBoatTrip) {
          // Walking and rowing are handled by LakeBoats.
        } else if (actor.isOnPicnic) {
          // Walking and seated meadow picnic choreography are handled by PicnicGatheringManager.
        } else if (actor.isOnFerrisWheel) {
          // Managed by London Eye queue & capsule sync
        } else if (actor.isOnHotAirBalloon) {
          // Managed by Hot Air Balloon Field boarding & basket sync
        } else if (actor.isPlayingSnowPiano) {
          // Managed by AuroraIgloos Winter Sonata snow piano performance
        } else {
          updateAutonomousRabbit(
            actor,
            dt,
            elapsed,
            village.colliders,
            village.bbqSpot,
            village.slidePath,
            thorScarf.isLightningFor(actor),
            activePos,
            {
              tossDuckFood: village.tossDuckFood,
              spawnPondRipple: village.spawnPondRipple,
            },
            village.plazaBench
          );
        }
      }
      const actorWorldPos = actor.isOnBus
        ? bus.root.position
        : actor.isNpcDriving
          ? car.root.position
          : actor.isNpcBiking
            ? bike.root.position
            : actor.doll.root.position;
      let distToPlayer = isPlayer ? 0 : actorWorldPos.distanceTo(activePos);
      // Allow players watching airborne hot air balloons from below/nearby to see basket chatter clouds
      if (!isPlayer && actor.isOnHotAirBalloon && balloonRiders.get(actor)?.phase === 'riding') {
        const dx = actorWorldPos.x - activePos.x;
        const dy = Math.max(0, Math.abs(actorWorldPos.y - activePos.y) - 22);
        const dz = actorWorldPos.z - activePos.z;
        distToPlayer = Math.min(distToPlayer, Math.hypot(dx, dy, dz));
      }
      // Suppress unrelated ambient walking/jogging lines while participating in scripted events or group activities
      const isInScriptedEvent =
        dojoRaidEvent.isActiveFor(actor) ||
        aibaBandShowEvent.isActiveFor(actor) ||
        stallEvent.isActiveFor(actor) ||
        catwalkEvent.isActiveFor(actor) ||
        founderPatrolEvent.isActiveFor(actor) ||
        balloonFireworks.isActiveFor(actor) ||
        leungShopKickEvent.isActiveFor(actor) ||
        thorScarf.isActiveFor(actor) ||
        chiefLecture.isActiveFor(actor) ||
        boatReturn.isActiveFor(actor) ||
        lampRepair.isActiveFor(actor) ||
        bbqReplace.isActiveFor(actor) ||
        actor.isOnBoatTrip ||
        actor.isOnPicnic ||
        actor.isInHomeGathering ||
        actor.isPlayingSnowPiano;
      if (isInScriptedEvent) {
        actor.dialogueCloud.deferRandomLine(2.6, true);
      }

      if (isPlayer && playerIceCreamSplatCloudTimer > 0) {
        playerIceCreamSplatCloudTimer = Math.max(0, playerIceCreamSplatCloudTimer - dt);
      }

      // Keep dialogue cloud visible for player during Thor Shawl chant, wedding photo, dojo raid, seated chats, or spinner dizziness!
      const hideCloud =
        (isPlayer &&
          !dojoRaidEvent.isActiveFor(actor) &&
          !thorScarf.isActiveFor(actor) &&
          !actor.photoPoseActive &&
          playerSpinnerCloudTimer <= 0 &&
          playerPondCloudTimer <= 0 &&
          playerBbqCloudTimer <= 0 &&
          playerBenchCloudTimer <= 0 &&
          playerBalloonCloudTimer <= 0 &&
          playerFounderGreetCloudTimer <= 0 &&
          playerIceCreamSplatCloudTimer <= 0 &&
          !balloonFireworks.isShowingPlayerCloud() &&
          balloonCouplePhoto.playerCloudTimer <= 0 &&
          !seatedChatter.isPlayerSpeaking(actor)) ||
        actor.talkingToPlayer ||
        isPolaroidOpen();
      const ignoreRange =
        dojoRaidEvent.isActiveFor(actor) ||
        aibaBandShowEvent.isActiveFor(actor) ||
        leungShopKickEvent.isActiveFor(actor);
      actor.dialogueCloud.update(
        dt,
        elapsed,
        hideCloud,
        distToPlayer,
        actor.photoPoseActive,
        isNight,
        ignoreRange
      );
    }

    const prevThorPhase = thorScarf.phase;
    thorScarf.update(dt, elapsed);
    if (prevThorPhase !== 'lightning' && thorScarf.phase === 'lightning' && !isIndoors) {
      sfxSystem.playThunder();
    }
    const showerSoundActive =
      isIndoors &&
      currentCottageIsBathroom &&
      (isTakingBath ||
        (bathroomShower.isOccupied() && bathroomShower.getActiveActivity() === 'shower'));
    sfxSystem.updateShowerLoop(dt, showerSoundActive);
    const playerHelicopterActive =
      !isIndoors &&
      !isDriving &&
      !isBiking &&
      playerBusRole === 'none' &&
      !isSleeping &&
      !isRunningTreadmill &&
      !isWeddingPhotoActive &&
      !activeActor.vehicleTransition &&
      playerController.isHelicopterActive();
    sfxSystem.updateHelicopterLoop(
      dt,
      playerHelicopterActive,
      playerController.isHelicopterRising()
    );
    // Hot air balloon propane burner fire roar (full volume when riding, 3D proximity when outdoors)
    let balloonBurnerAudible = 0;
    if (!isIndoors) {
      const playerBalloonSt = balloonRiders.get(activeActor);
      if (playerBalloonSt && playerBalloonSt.phase === 'riding') {
        const ridingBalloon = village.balloonField.balloons[playerBalloonSt.balloonIndex];
        if (ridingBalloon) {
          const bLvl = ridingBalloon.getBurnerLevel();
          balloonBurnerAudible = bLvl > 0.12 ? bLvl : 0;
        }
      } else {
        const lPos = activeActor.doll.root.position;
        for (const b of village.balloonField.balloons) {
          const bLvl = b.getBurnerLevel();
          if (bLvl <= 0.14) continue;
          b.getWorldPosition(balloonAudioTmpPos);
          const d = lPos.distanceTo(balloonAudioTmpPos);
          if (d < 34) {
            const prox = 1 - THREE.MathUtils.smoothstep(d, 7, 34);
            const audible = bLvl * prox * 0.72;
            if (audible > balloonBurnerAudible) balloonBurnerAudible = audible;
          }
        }
      }
    }
    sfxSystem.updateBalloonBurnerLoop(dt, balloonBurnerAudible);
    sfxSystem.updateBoatMotorLoop(dt, isIndoors ? 0 : boats.motorIntensity, boats.speedNorm);
    activityLeases.update(elapsed);
    eventCoordinator.update(elapsed, activePos);
    const cancelRoutines = cancelNpcRoutinesForEvent;
    stallEvent.update(dt, activeActor, cancelRoutines);
    catwalkEvent.update(dt, activeActor, isWeddingPhotoActive, cancelRoutines);
    if (balloonCouple.consumePatrolReadyFromLambo()) {
      if (
        !founderPatrolEvent.isActive() &&
        !eventCoordinator.isAnyCinematicActive() &&
        !village.isWangAtSnowPiano()
      ) {
        founderPatrolEvent.startPatrol();
      } else if (!founderPatrolEvent.isActive()) {
        // World-level queue: wait for cinematic lane to clear instead of dropping the patrol
        eventCoordinator.enqueue('founderPatrol', 'ambient', elapsed, {
          ttlSeconds: 25,
          canStart: () => !founderPatrolEvent.isActive() && !village.isWangAtSnowPiano(),
          onStart: () => founderPatrolEvent.startPatrol(),
        });
      }
    }
    const patrolBlockedNow =
      eventCoordinator.isAnyCinematicActive() ||
      balloonCouple.isBusyForPatrol() ||
      village.isWangAtSnowPiano() ||
      balloonCouple.isCoupleDrivingLambo();
    founderPatrolEvent.update(
      dt,
      elapsed,
      activeActor,
      patrolBlockedNow,
      (actor) => {
        cancelRoutines(actor);
        indoorOccupancy.abortDoorWalk(actor, 16);
      },
      isNight
    );
    founderPatrolEvent.resolvePlayerCollision(activePos, 0.45);
    const fireworksVisibleNow = balloonFireworks.isFireworksVisible();
    const isMorningNow = activeTimeOfDay === 'morning';
    const coupleEventModeNow: BalloonCoupleEventMode =
      balloonCouplePhoto.stage === 'accepting' ||
      balloonCouplePhoto.stage === 'aiming' ||
      balloonCouplePhoto.stage === 'snapping' ||
      balloonCouplePhoto.stage === 'viewing' ||
      balloonCouplePhoto.stage === 'thanks'
        ? 'photo'
        : balloonCouplePhoto.stage === 'champagneShake' ||
            balloonCouplePhoto.stage === 'champagnePop'
          ? 'champagneWatch'
          : balloonCouplePhoto.stage === 'champagnePourLeung' ||
              balloonCouplePhoto.stage === 'champagnePourWang' ||
              balloonCouplePhoto.stage === 'champagnePourSelf'
            ? 'champagneReceive'
            : balloonCouplePhoto.stage === 'champagneToast'
              ? balloonCouplePhoto.timer > 1.45
                ? 'champagneToast'
                : 'champagneSip'
              : 'none';
    leungShopKickEvent.update(
      dt,
      elapsed,
      rabbits,
      activeActor,
      balloonCouple,
      village.colliders,
      activePos,
      isNight,
      isWeddingPhotoActive ||
        dojoRaidEvent.isActive() ||
        founderPatrolEvent.isActive() ||
        stallEvent.isActive() ||
        isProposalCinematicActive(),
      {
        onKickImpact: (kickPos) => {
          const dist = activePos.distanceTo(kickPos);
          const vol = THREE.MathUtils.clamp(1 - dist / 42, 0.15, 1);
          sfxSystem.playKungFuWhoosh(vol);
          sfxSystem.playKungFuPunch(vol * 0.95);
          if (dist < 42) sfxSystem.playImpact();
        },
        onLandImpact: (landPos) => {
          const dist = activePos.distanceTo(landPos);
          if (dist < 48) sfxSystem.playImpact();
        },
      }
    );
    if (!founderPatrolEvent.isActive()) {
      const isPlayerUsingLambo =
        (isDriving && drivenCarKind === 'lambo') ||
        activeActor.vehicleTransition?.vehicle === 'lambo';
      balloonCouple.update(
        dt,
        elapsed,
        activePos,
        village.isWangAtSnowPiano(),
        isWeddingPhotoActive || dojoRaidEvent.isActive() || isProposalCinematicActive(),
        isNight,
        fireworksVisibleNow,
        fireworksVisibleNow ? balloonFireworks.getFireworkCenter(balloonFireworkCenterTmp) : undefined,
        isMorningNow,
        playerAuroraBedIndex,
        coupleEventModeNow,
        village.isLeungAtSnowPiano(),
        isPlayerUsingLambo
      );
    }
    if (balloonCouple.consumePhoneShutterSfx()) {
      const distToWang = activePos.distanceTo(balloonCouple.wang.root.position);
      const vol = THREE.MathUtils.clamp(1 - distToWang / 32, 0, 1);
      if (vol > 0.05) {
        sfxSystem.playCameraShutter(vol * 0.75);
      }
    }
    if (balloonFireworks.consumeILoveUBurst()) {
      if (balloonCouple.getRidingBalloonIndex() >= 0) {
        balloonCouple.reactToILoveUFirework();
      }
    }
    const shapedFireworkBurst = balloonFireworks.consumeShapedBurst();
    if (shapedFireworkBurst) {
      const playerStForFw = balloonRiders.get(activeActor);
      const coupleRidingIdxNow = balloonCouple.getRidingBalloonIndex();
      const coupleWithPlayerNow =
        playerStForFw !== undefined &&
        playerStForFw.phase === 'riding' &&
        coupleRidingIdxNow >= 0 &&
        coupleRidingIdxNow === playerStForFw.balloonIndex;
      if (coupleWithPlayerNow) {
        balloonCouple.reactToShapedFirework(shapedFireworkBurst);
      } else if (playerStForFw !== undefined && playerStForFw.phase === 'riding') {
        const isEn = getLocale() === 'en';
        const shapeLineMap: Record<ShapedFireworkPattern, readonly string[]> = isEn
          ? {
              bunny: ['Whoa! A giant bunny-shaped firework in the sky!! 🐰🎆', 'Look at those glowing bunny ears—so cute! 🐰✨'],
              carrot: ['Haha a glowing orange carrot firework!! 🥕🎆', 'A giant carrot in the night sky—pure Rabbit Kingdom! 🥕✨'],
              star: ['Whoa, a giant sparkling golden star!! ⭐✨', 'Quick, make a wish on that shooting star firework! ⭐💛'],
              crown: ['A royal golden crown firework in the sky!! 👑🎆', 'Whoa, look at the colorful jewels on that crown! 👑✨'],
              crescent: ['A golden crescent moon and stars—so dreamy! 🌙✨', 'Look at that glowing crescent moon firework! 🌙💛'],
              butterfly: ['A shimmering pastel butterfly firework!! 🦋✨', 'Whoa, a giant butterfly fluttering in the night sky! 🦋💖'],
              flower: ['A blooming pink sakura flower firework!! 🌸🎆', 'Look at that giant blossom lighting up the sky! 🌸✨'],
              smiley: ['Haha a giant smiley face firework!! 😊🎆', 'That glowing smiley face is adorable! 😊✨'],
              money: ['Whoa, a giant golden $ firework!! 🤑🎆', 'Haha a shiny dollar-sign firework in the sky! 💰✨'],
              zzz: ['A Zzz firework?! Sleepy definitely helped with this! 😴🎆', 'Haha even the fireworks are sleepy—Zzz! 💤✨'],
            }
          : {
              bunny: ['嘩！天空開咗隻大兔兔型煙花呀，超得意！！🐰🎆', '快睇快睇！係發光長耳仔兔兔煙花呀！🐰✨'],
              carrot: ['哈哈哈竟然係發光紅蘿蔔型煙花！！🥕🎆', '天空開咗條大紅蘿蔔，兔仔王國限定呀！🥕✨'],
              star: ['嘩～好大粒閃令令五角星煙花呀！！⭐✨', '快啲趁呢粒金色星星煙花許個願先！⭐💛'],
              crown: ['哇！係閃閃發光嘅金皇冠煙花呀！！👑🎆', '皇冠煙花上面仲有彩色寶石，好有氣派呀！👑✨'],
              crescent: ['嘩！係彎彎金月亮配星星煙花呀，好夢幻！🌙✨', '呢個月亮星星煙花靚到似童話繪本一樣～ 🌙💛'],
              butterfly: ['哇！粉紫色大蝴蝶煙花喺夜空展翅呀！！🦋✨', '好仙氣嘅蝴蝶煙花，喺氣球上面睇超清楚！🦋💖'],
              flower: ['嘩！好大朵粉紅櫻花煙花喺面前綻放呀！！🌸🎆', '天空開咗朵發光花花，靚到唔捨得眨眼！🌸✨'],
              smiley: ['哈哈！天空出現個大笑哈哈煙花呀！！😊🎆', '個笑哈哈煙花紅卜卜腮紅好搞笑好治癒！😊✨'],
              money: ['嘩！巨型金色 $ 字煙花，發達啦哈哈！！🤑🎆', '天空開咗個閃令令錢符號煙花，好兆頭呀！💰✨'],
              zzz: ['竟然有 Zzz 煙花？！肯定係訓覺兔偷偷加料啦！😴🎆', '哈哈連煙花都恰眼瞓出 Zzz，超搞笑！💤✨'],
            };
        const pool = shapeLineMap[shapedFireworkBurst];
        const line = pool[Math.floor(Math.random() * pool.length)];
        // Pick a basket companion (or player) to cheer about the shaped firework!
        const basketBuddies: RabbitActor[] = [];
        for (const [r, st] of balloonRiders.entries()) {
          if (st.balloonIndex === playerStForFw.balloonIndex && st.phase === 'riding') {
            basketBuddies.push(r);
          }
        }
        const speaker =
          basketBuddies.find((r) => r !== activeActor && !r.dialogueCloud.isVisiblyShowing()) ??
          activeActor;
        showBalloonRiderLine(speaker, line, 3.8);
      }
    }
    const aibaActor = rabbits.find((r) => r.doll.config.id === 'aiba');
    if (aibaActor && aibaActor.doll.root.visible && aibaActor.indoorRoom === null) {
      balloonCouple.reactToAibaNearby(
        aibaActor.doll.root.position,
        (line, duration) => aibaActor.dialogueCloud.showTemporaryLine(line, duration),
        dt
      );
    }
    balloonCouple.resolvePlayerCollision(activePos, 0.45);

    // When 梁敏嬋 is shopping for clothes (morning solo or night with 王柏然), invite & prompt advisor bunnies to compliment her!
    if (balloonCouple.isLeungShopping()) {
      const leungPos = balloonCouple.leung.root.position;
      let advisorCount = 0;
      const usedBrowseSpots = new Set<number>([1]); // Spot 1 is where 梁敏嬋 stands
      for (const r of rabbits) {
        if (
          r.clothingStallState === 'browsing' ||
          r.clothingStallState === 'walkingToBrowse'
        ) {
          usedBrowseSpots.add(r.clothingStallSpotIndex);
          if (r.clothingStallRole === 'advisor') advisorCount++;
        }
      }

      // Ensure 1-2 advisor bunnies are beside 梁敏嬋 admiring her outfit
      leungAdvisorInviteTimer -= dt;
      if (advisorCount < 2 && leungAdvisorInviteTimer <= 0) {
        leungAdvisorInviteTimer = 2.6;
        const openSpotIdx = [0, 2, 3].find(
          (idx) => idx < clothingStallBrowseSpots.length && !usedBrowseSpots.has(idx)
        );
        if (openSpotIdx !== undefined) {
          let bestCandidate: RabbitActor | null = null;
          let bestDistSq = Infinity;
          for (const r of rabbits) {
            if (r === activeActor) continue;
            if (r.isInLeungKickEvent) continue;
            if (r.clothingStallState !== 'none') continue;
            if (!isActorFreeForBalloonFireworks(r)) continue;
            const dSq = r.doll.root.position.distanceToSquared(leungPos);
            if (dSq < 42 * 42 && dSq < bestDistSq) {
              bestDistSq = dSq;
              bestCandidate = r;
            }
          }
          if (bestCandidate) {
            bestCandidate.clothingStallState = 'walkingToBrowse';
            bestCandidate.clothingStallRole = 'advisor';
            bestCandidate.clothingStallSpotIndex = openSpotIdx;
            bestCandidate.clothingStallSpotTarget.copy(clothingStallBrowseSpots[openSpotIdx]);
            bestCandidate.clothingStallTimer = 18 + Math.random() * 8;
            bestCandidate.clothingTryOnBuddy = null;
            bestCandidate.clothingTryOnOutfitId = null;
            bestCandidate.clothingAdvisorLineTimer = 1.6;
          }
        }
      }

      // Advisor bunnies & boutique seller near 梁敏嬋 turn toward her and say she looks gorgeous!
      const praiseLines = t().clothingStall.advisorPraiseLeungLines;
      for (const r of rabbits) {
        if (r === activeActor || r.clothingStallServingPlayer) continue;
        const isAdvisorHere =
          r.clothingStallState === 'browsing' &&
          r.clothingStallRole === 'advisor' &&
          !r.clothingTryOnBuddy;
        const isSellerHere = r.clothingStallState === 'selling';
        if (!isAdvisorHere && !isSellerHere) continue;

        if (isAdvisorHere) {
          const toLeungYaw = Math.atan2(
            leungPos.x - r.doll.root.position.x,
            leungPos.z - r.doll.root.position.z
          );
          let yDiff = toLeungYaw - r.doll.root.rotation.y;
          while (yDiff > Math.PI) yDiff -= Math.PI * 2;
          while (yDiff < -Math.PI) yDiff += Math.PI * 2;
          r.doll.root.rotation.y += yDiff * Math.min(1, dt * 6.5);
        }

        const nextAt = leungAdvisorPraiseAt.get(r) ?? 0;
        if (elapsed >= nextAt && praiseLines.length > 0) {
          const line = praiseLines[Math.floor(Math.random() * praiseLines.length)];
          r.dialogueCloud.showTemporaryLine(line, 4.0);
          leungAdvisorPraiseAt.set(r, elapsed + 6.5 + Math.random() * 4.5);
        }
      }

      // Keep the stationed clothing seller right at the boutique while interacting with 梁敏嬋!
      if (leungInteractingSeller) {
        const sellerDistFromStall = Math.hypot(
          leungInteractingSeller.doll.root.position.x - CLOTHING_STALL.x,
          leungInteractingSeller.doll.root.position.z - CLOTHING_STALL.z
        );
        // If the seller actually walked away (e.g. player switched perspective to them and walked off!)
        if (
          (leungInteractingSeller === activeActor && sellerDistFromStall > 4.6) ||
          (leungInteractingSeller !== activeActor &&
            leungInteractingSeller.clothingStallState !== 'selling' &&
            sellerDistFromStall > 4.6)
        ) {
          leungInteractingSeller.clothingStallServingLeung = false;
          leungInteractingSeller = null;
          balloonCouple.onMorningSellerWalkedAway();
        } else if (
          leungInteractingSeller !== activeActor &&
          leungInteractingSeller.clothingStallState === 'selling'
        ) {
          leungInteractingSeller.clothingStallServingLeung = true;
          leungInteractingSeller.clothingStallTimer = Math.max(
            leungInteractingSeller.clothingStallTimer,
            12.0
          );
        }
      } else {
        const stationedSeller = rabbits.find(
          (r) => r !== activeActor && r.clothingStallState === 'selling'
        );
        if (stationedSeller) {
          leungInteractingSeller = stationedSeller;
          stationedSeller.clothingStallServingLeung = true;
          stationedSeller.clothingStallTimer = Math.max(
            stationedSeller.clothingStallTimer,
            12.0
          );
        }
      }

      // Seller announces a "Buy 1 Get 1 Free" / discount promo -> 梁敏嬋 gets heart-eyes & tries on non-stop!
      if (balloonCouple.isLeungMorningShopping() && !balloonCouple.hasTriggeredMorningDiscount()) {
        leungSellerDiscountTimer -= dt;
        if (leungSellerDiscountTimer <= 0) {
          const seller =
            leungInteractingSeller &&
            leungInteractingSeller !== activeActor &&
            leungInteractingSeller.clothingStallState === 'selling' &&
            !leungInteractingSeller.clothingStallServingPlayer
              ? leungInteractingSeller
              : rabbits.find(
                  (r) =>
                    r !== activeActor &&
                    r.clothingStallState === 'selling' &&
                    !r.clothingStallServingPlayer
                );
          if (seller) {
            leungInteractingSeller = seller;
            seller.clothingStallServingLeung = true;
            const promoLines = t().clothingStall.sellerDiscountPromoLines;
            if (promoLines.length > 0) {
              const promo = promoLines[Math.floor(Math.random() * promoLines.length)];
              seller.dialogueCloud.showTemporaryLine(promo, 4.2);
              leungAdvisorPraiseAt.set(seller, elapsed + 6.5);
            }
            balloonCouple.triggerMorningDiscountFrenzy();
          } else {
            leungSellerDiscountTimer = 2.0;
          }
        }
      }
    } else {
      leungSellerDiscountTimer = 6.0 + Math.random() * 3.5;
      if (leungInteractingSeller) {
        leungInteractingSeller.clothingStallServingLeung = false;
        leungInteractingSeller = null;
      }
    }
    founderIndoor.updateSchedule(dt, founderPatrolEvent.isActive());
    bathroomShower.updateSchedule(dt);
    chiefLecture.update(dt, elapsed, {
      isPlayerIndoors: false,
      isPlayerInOffice: false,
      activeActor,
      isBusyGlobal:
        isWeddingPhotoActive ||
        dojoRaidEvent.isActive() ||
        isProposalCinematicActive() ||
        (stallEvent.isActive() && !chiefLecture.isActiveOutdoors() && !chiefLecture.isLecturingInside()),
      isNight,
      canStartForActor: canStartChiefLectureActor,
      prepareActorForChase: (actor) => {
        founderPatrolEvent.releaseActor(actor);
        cancelRoutines(actor);
        indoorOccupancy.exitIndoorToOutdoor(actor, false, village.colliders, 45);
      },
    });
    lampRepair.updateSchedule(dt, isActorFreeForLampRepair);
    boatReturn.updateSchedule(dt, isActorFreeForLampRepair);
    bbqReplace.updateSchedule(dt, isActorFreeForBbqReplace);

    // If the player rode the same hot air balloon with 王柏然 & 梁敏嬋, auto-disembark when they do
    // onto a clear viewing spot facing them so you watch 梁敏嬋 kiss 王柏然 and stroll out hand-in-hand!
    {
      const pSt = balloonRiders.get(activeActor);
      if (
        pSt &&
        pSt.phase === 'riding' &&
        balloonCouple.getPhase() === 'disembarkingBalloon' &&
        balloonCouple.getRidingBalloonIndex() === pSt.balloonIndex
      ) {
        const b = village.balloonField.balloons[pSt.balloonIndex];
        if (b) {
          const radX = b.exitSpot.x - b.padWorldPos.x;
          const radZ = b.exitSpot.z - b.padWorldPos.z;
          const radLen = Math.hypot(radX, radZ) || 1;
          const outX = radX / radLen;
          const outZ = radZ / radLen;
          const tanX = -outZ;
          const tanZ = outX;
          const vx = b.exitSpot.x + outX * 2.75 + tanX * 1.15;
          const vz = b.exitSpot.z + outZ * 2.75 + tanZ * 1.15;
          const vy = Math.max(getTerrainHeight(vx, vz), getBalloonFieldFloorHeight(vx, vz));
          const viewPos = new THREE.Vector3(vx, vy, vz);
          const faceCoupleYaw = Math.atan2(b.exitSpot.x - vx, b.exitSpot.z - vz);
          exitHotAirBalloonAsPlayer({
            pos: viewPos,
            faceYaw: faceCoupleYaw,
            frameCouple: true,
          });
        }
      }
    }

    // Town-center fireworks celebration while the player rides a hot air balloon over the plaza!
    const playerBalloonSt = balloonRiders.get(activeActor);
    const playerRidingBalloon =
      playerBalloonSt !== undefined && playerBalloonSt.phase === 'riding';
    const coupleBalloonIdx = balloonCouple.getRidingBalloonIndex();
    const playerWithCoupleOnBalloon =
      playerRidingBalloon &&
      playerBalloonSt !== undefined &&
      coupleBalloonIdx >= 0 &&
      coupleBalloonIdx === playerBalloonSt.balloonIndex;
    let playerBalloonAlt = 0;
    if (playerRidingBalloon && playerBalloonSt) {
      const pb = village.balloonField.balloons[playerBalloonSt.balloonIndex];
      if (pb) {
        pb.getWorldPosition(balloonFireworkPosTmp);
        playerBalloonAlt = pb.getAltitude();
      }
    } else {
      balloonFireworkPosTmp.copy(activePos);
    }
    balloonFireworks.update(dt, elapsed, {
      isNight,
      playerOnBalloon: playerRidingBalloon,
      isCoupleOnBalloon: playerWithCoupleOnBalloon,
      balloonWorldPos: balloonFireworkPosTmp,
      balloonAltitude: playerBalloonAlt,
      activeActor,
      isBusyGlobal:
        isWeddingPhotoActive ||
        dojoRaidEvent.isActive() ||
        isProposalCinematicActive(),
      canStartForActor: canStartBalloonFireworks,
      onCancelOtherRoutines: (actor) => {
        cancelRoutines(actor);
        indoorOccupancy.abortDoorWalk(actor, 16);
      },
      playLaunchSfx: (vol) => sfxSystem.playFireworkLaunch(vol),
      playBurstSfx: (vol) => sfxSystem.playFireworkBurst(vol),
    });

    // Show storybook description box while the firework rabbit is preparing (and briefly as fireworks start!),
    // and blow clouds out of the Ring Road as fireworks are about to begin!
    {
      const fwPhaseNow = balloonFireworks.getPhase();
      const fireworksOngoingNow =
        fwPhaseNow === 'launching' ||
        fwPhaseNow === 'celebrating' ||
        balloonFireworks.isFireworksVisible();
      const playerBalloonPhaseNow =
        playerRidingBalloon && playerBalloonSt
          ? village.balloonField.balloons[playerBalloonSt.balloonIndex]?.getPhase()
          : undefined;
      if (!playerRidingBalloon || playerBalloonPhaseNow === 'docked' || playerBalloonPhaseNow === 'descending') {
        balloonPostFireworkSlowdown = false;
      } else if (fireworksOngoingNow) {
        balloonPostFireworkSlowdown = true;
      }
      village.setFireworkSkyClear(
        fwPhaseNow === 'throwing' ||
          fwPhaseNow === 'preparing' ||
          fwPhaseNow === 'launching' ||
          fwPhaseNow === 'celebrating'
      );
      village.balloonField.setFireworkSlowdown(
        fireworksOngoingNow ||
          balloonPostFireworkSlowdown ||
          balloonCouplePhoto.stage !== 'idle'
      );
      const fwPhaseChanged = fwPhaseNow !== lastBalloonFwPhaseForCaption;
      if (fwPhaseNow === 'launching' && lastBalloonFwPhaseForCaption !== 'launching') {
        balloonCinemaLaunchCaptionTimer = 4.2;
      } else if (fwPhaseNow === 'idle') {
        balloonCinemaLaunchCaptionTimer = 0;
      } else if (balloonCinemaLaunchCaptionTimer > 0) {
        balloonCinemaLaunchCaptionTimer = Math.max(0, balloonCinemaLaunchCaptionTimer - dt);
      }
      lastBalloonFwPhaseForCaption = fwPhaseNow;

      const launcherName = balloonFireworks.getLauncherDisplayName();
      const inPrepCinema =
        !isIndoors &&
        playerRidingBalloon &&
        balloonCinemaCamEnabled &&
        launcherName !== null &&
        (fwPhaseNow === 'walking' || fwPhaseNow === 'throwing' || fwPhaseNow === 'preparing');
      setBalloonPrepMovieMode(inPrepCinema);

      const showPrepCaption =
        !isIndoors &&
        playerRidingBalloon &&
        launcherName !== null &&
        (fwPhaseNow === 'walking' ||
          fwPhaseNow === 'throwing' ||
          fwPhaseNow === 'preparing' ||
          (fwPhaseNow === 'launching' && balloonCinemaLaunchCaptionTimer > 0));

      balloonCinemaCaptionEl.classList.toggle('hidden', !showPrepCaption);
      if (showPrepCaption && launcherName) {
        const isEn = getLocale() === 'en';
        let captionText = '';
        if (fwPhaseNow === 'walking') {
          balloonCaptionTagEl.textContent = isEn
            ? '🎆 Narrator · Town Center Plaza'
            : '🎆 旁白 · 市中心廣場';
          captionText = playerWithCoupleOnBalloon
            ? isEn
              ? `Huh? ${launcherName} is hurrying to the town center plaza... Turns out Pak Yin asked ${launcherName} for a secret favor much earlier! 🤔✨`
              : `咦？${launcherName} 匆匆忙忙跑去市中心廣場……原來係王柏然很早就秘密拜託咗佢幫手！🤔✨`
            : isEn
              ? `Huh? ${launcherName} is hurrying to the town center plaza with a red firework crate! 🤔✨`
              : `咦？${launcherName} 抱住個紅噹噹煙花盒匆匆忙忙跑去市中心廣場喎！🤔✨`;
        } else if (fwPhaseNow === 'throwing') {
          balloonCaptionTagEl.textContent = isEn
            ? '🎇 Narrator · Emergency Firework Toss!'
            : '🎇 旁白 · 空中拋煙花盒！';
          captionText = isEn
            ? `Whoa! ${launcherName} couldn’t make it to the spot in time and tossed the firework box straight into the town center plaza to fire! 🎇🙌`
            : `哎呀！${launcherName} 途中遇阻無法到達預定位置，即刻將煙花盒高高拋向市中心廣場準備噴射！🎇🙌`;
        } else if (fwPhaseNow === 'preparing') {
          balloonCaptionTagEl.textContent = isEn
            ? '🌬️ Narrator · Secret Preparation'
            : '🌬️ 旁白 · 預備驚喜煙花';
          captionText = playerWithCoupleOnBalloon
            ? isEn
              ? `A gentle breeze sweeps the clouds out of the Ring Road... ${launcherName}, whom Pak Yin asked much earlier, is secretly preparing the fireworks in the plaza! 🌬️☁️🎆`
              : `上空飄起一陣風，把環形馬路內的雲都吹離了……王柏然很早就拜託咗 ${launcherName}，此刻佢正喺市中心偷偷預備煙花！🌬️☁️🎆`
            : isEn
              ? `A gentle breeze sweeps the clouds out of the Ring Road... ${launcherName} is secretly preparing a surprise firework show in the plaza! 🌬️☁️🎆`
              : `上空飄起一陣風，把環形馬路內的雲都吹離了……${launcherName} 此刻正喺市中心偷偷預備驚喜煙花！🌬️☁️🎆`;
        } else {
          balloonCaptionTagEl.textContent = playerWithCoupleOnBalloon
            ? isEn
              ? '🎆 Narrator · Pak Yin’s Surprise Fireworks!'
              : '🎆 旁白 · 王柏然嘅秘密煙花！'
            : isEn
              ? '🎆 Narrator · Rabbit Kingdom Sky Fireworks!'
              : '🎆 旁白 · 兔兔王國夜空煙花！';
          captionText = playerWithCoupleOnBalloon
            ? isEn
              ? `BOOM!! The surprise fireworks Pak Yin asked ${launcherName} to prepare earlier burst across the Rabbit Kingdom night sky! 🎆🎇💕`
              : `砰！！王柏然很早拜託 ${launcherName} 預備嘅秘密煙花正式升空，照亮成個兔兔王國夜空！🎆🎇💕`
            : isEn
              ? `BOOM!! The surprise fireworks ${launcherName} prepared burst across the Rabbit Kingdom night sky! 🎆🎇✨`
              : `砰！！${launcherName} 準備嘅驚喜煙花正式升空，照亮成個兔兔王國夜空！🎆🎇✨`;
        }
        balloonCaptionTextEl.textContent = captionText;
        if (fwPhaseChanged && captionText) {
          dialogueLog.addEntry({
            rabbitId: 'cinemaNarrator',
            fallbackName: isEn ? 'Narrator' : '旁白',
            furColor: '#3a2c44',
            shirtColor: '#ffcf6e',
            text: captionText,
            kind: 'dialogue',
          });
        }
      }
    }

    // Post-firework balloon couple photo: if the player is riding with 梁敏嬋 & 王柏然, she asks you to take their photo!
    if (balloonCouplePhoto.playerCloudTimer > 0) {
      balloonCouplePhoto.playerCloudTimer = Math.max(0, balloonCouplePhoto.playerCloudTimer - dt);
    }

    const fwPhaseForPhoto = balloonFireworks.getPhase();
    if (!playerWithCoupleOnBalloon) {
      fireworkShowStartedForCouple = false;
    } else if (fwPhaseForPhoto === 'launching' || fwPhaseForPhoto === 'celebrating') {
      fireworkShowStartedForCouple = true;
    }

    const fireworksJustEnded =
      balloonFireworks.consumeJustFinished() ||
      (fireworkShowStartedForCouple &&
        fwPhaseForPhoto === 'idle' &&
        !balloonFireworks.isFireworksVisible());

    if (
      fireworksJustEnded &&
      playerWithCoupleOnBalloon &&
      playerBalloonSt &&
      balloonCouplePhoto.stage === 'idle'
    ) {
      fireworkShowStartedForCouple = false;
      balloonCouplePhoto.stage = 'asking';
      balloonCouplePhoto.timer = 3.6;
      balloonCouplePhoto.actor = activeActor;
      balloonCouplePhoto.balloonIndex = playerBalloonSt.balloonIndex;
      balloonCouplePhoto.shotsTaken = 0;
      const askLine =
        getLocale() === 'en'
          ? 'Excuse me~ The fireworks were so lovely! Could you take a photo for us? 📸💕'
          : '唔好意思呀，頭先啲煙花真係好靚，可否替我們影相呀？📸💕';
      balloonCouple.leung.dialogueCloud.showTemporaryLine(askLine, 3.4);
    }

    if (balloonCouplePhoto.stage !== 'idle') {
      if (
        !playerWithCoupleOnBalloon ||
        balloonCouplePhoto.actor !== activeActor ||
        !playerBalloonSt ||
        playerBalloonSt.balloonIndex !== balloonCouplePhoto.balloonIndex
      ) {
        cancelBalloonCouplePhoto();
      } else {
        balloonCouplePhoto.timer -= dt;
        const isEn = getLocale() === 'en';
        if (balloonCouplePhoto.stage === 'asking' && balloonCouplePhoto.timer <= 0) {
          balloonCouplePhoto.stage = 'accepting';
          balloonCouplePhoto.timer = 1.9;
          activeActor.doll.setCameraVisible(true);
          activeActor.dialogueCloud.showTemporaryLine(
            isEn
              ? 'Of course! Say cheese—one, two, three! 📸✨'
              : '好呀！冇問題！一、二、三——笑一個！📸✨',
            3.0
          );
          balloonCouplePhoto.playerCloudTimer = 3.0;
        } else if (balloonCouplePhoto.stage === 'accepting' && balloonCouplePhoto.timer <= 0) {
          // Switch from third-person to the player character's first-person view facing the couple!
          balloonCouplePhoto.stage = 'aiming';
          balloonCouplePhoto.timer = 1.55;
          balloonCouple.wang.dialogueCloud.showTemporaryLine(
            isEn
              ? 'Cheese~ You look gorgeous tonight, Man Sim! 🥰📸'
              : '茄子～梁敏嬋你今晚笑得好靚！🥰📸',
            2.2
          );
        } else if (balloonCouplePhoto.stage === 'aiming' && balloonCouplePhoto.timer <= 0) {
          // Ka-cha! Capture the live first-person frame into a Polaroid photo print!
          balloonCouplePhoto.stage = 'snapping';
          balloonCouplePhoto.timer = 0.25;
          balloonCouplePhoto.shotsTaken = 1;
          balloonCouplePhoto.pendingCapture = true;
        } else if (
          balloonCouplePhoto.stage === 'viewing' &&
          balloonCouplePhoto.polaroidDelayTimeout === null &&
          balloonCouplePhoto.polaroidStowFinishTimeout === null &&
          !isPolaroidOpen()
        ) {
          // Once the Polaroid has turned into a backpack keepsake, briefly exchange thanks & start champagne!
          awardBalloonCouplePhotoItem(activeActor);
          balloonCouplePhoto.stage = 'thanks';
          balloonCouplePhoto.timer = 2.6;
          balloonCouplePhoto.stageDuration = 2.6;
          activeActor.doll.setCameraVisible(false);
          balloonCouple.leung.dialogueCloud.showTemporaryLine(
            isEn
              ? 'Thank you so much for taking such lovely photos for us! 💖🎈'
              : '多謝你幫我哋影得咁靚！今晚真係最難忘嘅回憶～ 💖🎈',
            3.2
          );
          activeActor.dialogueCloud.showTemporaryLine(
            isEn
              ? 'Saved the photo to my bag! You two look wonderful together~ 📸✨'
              : '相片已經收好入背包啦！你哋真係好登對呀～ 📸✨',
            2.8
          );
          balloonCouplePhoto.playerCloudTimer = 2.8;
        } else if (balloonCouplePhoto.stage === 'thanks' && balloonCouplePhoto.timer <= 0) {
          // After chatting for a bit, the player pulls out a champagne bottle and shakes it!
          balloonCouplePhoto.stage = 'champagneShake';
          balloonCouplePhoto.timer = 2.8;
          balloonCouplePhoto.stageDuration = 2.8;
          activeActor.doll.setChampagneBottleVisible(true);
          activeActor.dialogueCloud.showTemporaryLine(
            isEn
              ? 'Such a romantic night deserves champagne! Let me give it a good shake~ 🍾✨'
              : '既然今晚咁浪漫，不如開支香檳慶祝下啦！搖一搖先～🍾✨',
            3.0
          );
          balloonCouplePhoto.playerCloudTimer = 3.0;
        } else if (balloonCouplePhoto.stage === 'champagneShake' && balloonCouplePhoto.timer <= 0) {
          // POP! Launch the cork + golden foam spray into the night sky!
          balloonCouplePhoto.stage = 'champagnePop';
          balloonCouplePhoto.timer = 2.1;
          balloonCouplePhoto.stageDuration = 2.1;
          activeActor.doll.triggerChampagnePop();
          sfxSystem.playChampagnePop(0.95);
          activeActor.dialogueCloud.showTemporaryLine(
            isEn ? 'POP!! Cheers to tonight!! 🍾💥✨' : '砰——！開到啦！！🍾💥✨',
            2.4
          );
          balloonCouplePhoto.playerCloudTimer = 2.4;
          balloonCouple.leung.dialogueCloud.showTemporaryLine(
            isEn
              ? 'Whoa!! Champagne up in the hot air balloon! 🥂✨'
              : '嘩！好正呀！喺熱氣球開香檳呀～🥂✨',
            2.5
          );
        } else if (balloonCouplePhoto.stage === 'champagnePop' && balloonCouplePhoto.timer <= 0) {
          // Pour champagne for 梁敏嬋 first (both couple flutes appear empty, hers fills up!)
          balloonCouplePhoto.stage = 'champagnePourLeung';
          balloonCouplePhoto.timer = 2.1;
          balloonCouplePhoto.stageDuration = 2.1;
          balloonCouple.leung.setChampagneFluteVisible(true, 0);
          balloonCouple.wang.setChampagneFluteVisible(true, 0);
          sfxSystem.playChampagnePour(0.88);
          activeActor.dialogueCloud.showTemporaryLine(
            isEn ? 'Ladies first—pouring yours first! 🥂' : '女士優先～幫你斟滿一杯先！🥂',
            2.2
          );
          balloonCouplePhoto.playerCloudTimer = 2.2;
        } else if (balloonCouplePhoto.stage === 'champagnePourLeung') {
          const fill = THREE.MathUtils.clamp(
            1 - balloonCouplePhoto.timer / balloonCouplePhoto.stageDuration,
            0,
            1
          );
          balloonCouple.leung.setChampagneFluteFill(fill);
          if (balloonCouplePhoto.timer <= 0) {
            balloonCouple.leung.setChampagneFluteFill(1);
            // Pour champagne for 王柏然 next!
            balloonCouplePhoto.stage = 'champagnePourWang';
            balloonCouplePhoto.timer = 2.1;
            balloonCouplePhoto.stageDuration = 2.1;
            sfxSystem.playChampagnePour(0.88);
            balloonCouple.wang.dialogueCloud.showTemporaryLine(
              isEn
                ? 'Thanks a ton! Feeling super classy up here~ 🥂😄'
                : '多謝晒！今晚真係夠晒派頭～🥂😄',
              2.4
            );
          }
        } else if (balloonCouplePhoto.stage === 'champagnePourWang') {
          const fill = THREE.MathUtils.clamp(
            1 - balloonCouplePhoto.timer / balloonCouplePhoto.stageDuration,
            0,
            1
          );
          balloonCouple.wang.setChampagneFluteFill(fill);
          if (balloonCouplePhoto.timer <= 0) {
            balloonCouple.wang.setChampagneFluteFill(1);
            // Pour a full flute for the player character themselves!
            balloonCouplePhoto.stage = 'champagnePourSelf';
            balloonCouplePhoto.timer = 2.0;
            balloonCouplePhoto.stageDuration = 2.0;
            activeActor.doll.setChampagneFluteVisible(true, 0);
            sfxSystem.playChampagnePour(0.85);
            activeActor.dialogueCloud.showTemporaryLine(
              isEn ? 'And one full glass for myself~ 🥂✨' : '再幫自己斟滿一杯～🥂✨',
              2.1
            );
            balloonCouplePhoto.playerCloudTimer = 2.1;
          }
        } else if (balloonCouplePhoto.stage === 'champagnePourSelf') {
          const fill = THREE.MathUtils.clamp(
            1 - balloonCouplePhoto.timer / balloonCouplePhoto.stageDuration,
            0,
            1
          );
          activeActor.doll.setChampagneFluteFill(fill);
          if (balloonCouplePhoto.timer <= 0) {
            activeActor.doll.setChampagneFluteFill(1);
            activeActor.doll.setChampagneBottleVisible(false);
            // All three raise glasses and toast ("三人乾杯")!
            balloonCouplePhoto.stage = 'champagneToast';
            balloonCouplePhoto.timer = 3.9;
            balloonCouplePhoto.stageDuration = 3.9;
            balloonCouplePhoto.toastClinked = false;
          }
        } else if (balloonCouplePhoto.stage === 'champagneToast') {
          const elapsedInToast = balloonCouplePhoto.stageDuration - balloonCouplePhoto.timer;
          if (!balloonCouplePhoto.toastClinked && elapsedInToast >= 0.55) {
            balloonCouplePhoto.toastClinked = true;
            sfxSystem.playGlassClink(1.0);
            const pPos = activeActor.doll.root.position;
            const lPos = balloonCouple.leung.root.position;
            const wPos = balloonCouple.wang.root.position;
            triggerToastSparkBurst(
              (pPos.x + lPos.x + wPos.x) / 3,
              (pPos.y + lPos.y + wPos.y) / 3 + 1.18,
              (pPos.z + lPos.z + wPos.z) / 3
            );
            activeActor.dialogueCloud.showTemporaryLine(
              isEn
                ? 'Cheers!! Wishing you two endless happiness! 🥂✨'
                : '乾杯！！祝你哋永遠幸福快樂！🥂✨',
              3.4
            );
            balloonCouplePhoto.playerCloudTimer = 3.4;
            balloonCouple.leung.dialogueCloud.showTemporaryLine(
              isEn
                ? 'Cheers~ Thank you for celebrating with us! 🥂💕'
                : '乾杯～多謝你同我哋一齊慶祝！🥂💕',
              3.4
            );
            balloonCouple.wang.dialogueCloud.showTemporaryLine(
              isEn ? 'Cheers!! Bottoms up!! 🥂🎉' : '乾杯！！飲勝！！🥂🎉',
              3.4
            );
          }
          if (balloonCouplePhoto.timer <= 0) {
            cancelBalloonCouplePhoto();
            balloonCinemaEndedAfterPhoto = true;
            balloonCinemaCamEnabled = false;
            updateBalloonHudText();
          }
        }
      }
    }

    // Update golden toast clink sparkle particles
    if (toastSparkGroup.visible) {
      let anySparkAlive = false;
      for (const p of toastSparkParticles) {
        if (p.life <= 0) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.life = 0;
          p.mat.opacity = 0;
          p.mesh.scale.setScalar(0.001);
          continue;
        }
        anySparkAlive = true;
        p.vel.y -= 1.8 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.y += dt * 7;
        p.mesh.rotation.x += dt * 5;
        const f = p.life / p.maxLife;
        p.mat.opacity = 1 - f;
        p.mesh.scale.setScalar(0.55 + Math.sin(f * Math.PI) * 1.15);
      }
      if (!anySparkAlive) {
        toastSparkGroup.visible = false;
      }
    }

    // Soft plushie-to-plushie collision so bunnies don't clip through each other
    resolveRabbitCollisions(
      rabbits,
      activeIndex,
      boats.rowing || isDriving || isBiking || onBusAsPlayer,
      isRoasting ||
        isFishing ||
        playerSpinnerSeatIndex >= 0 ||
        playerSwingSeatIndex >= 0 ||
        playerSeesawSeatIndex >= 0 ||
        playerPlazaBenchSeatIndex >= 0
    );

    // Sync floating 'Zzz' sprites above the plaza wooden bench whenever 訓覺兔 is napping on it!
    village.plazaBench.setSleeping(
      playerPlazaBenchSleeping || rabbits.some((r) => r.plazaBenchState === 'sleeping')
    );

    // --- Vehicle Physical Space & Launch-Into-The-Air Collisions ---
    // Size hierarchy: Bus (3) > Car (2) > Bike (1) > Bunny on foot (0)
    const vehicles = [
      {
        kind: 'bus' as const,
        tier: 3,
        radius: 1.95,
        pos: bus.root.position,
        yaw: bus.root.rotation.y,
        speed: bus.speed,
        stop: () => {
          bus.speed *= 0.2;
        },
        launch: null as ((vx: number, vy: number, vz: number) => void) | null,
        rider: playerBusRole === 'driver' ? activeActor : npcBusDriver,
      },
      {
        kind: 'car' as const,
        tier: 2,
        radius: 1.4,
        pos: car.root.position,
        yaw: car.root.rotation.y,
        speed: car.speed,
        stop: () => {
          car.speed *= 0.2;
        },
        launch: (vx: number, vy: number, vz: number) => car.launch(vx, vy, vz),
        rider: isDriving && drivenCarKind === 'car' ? activeActor : npcDriver,
      },
      {
        kind: 'lambo' as const,
        tier: 2,
        radius: 1.48,
        pos: lambo.root.position,
        yaw: lambo.root.rotation.y,
        speed: lambo.speed,
        stop: () => {
          lambo.speed *= 0.2;
        },
        launch: (vx: number, vy: number, vz: number) => lambo.launch(vx, vy, vz),
        rider: isDriving && drivenCarKind === 'lambo' ? activeActor : null,
      },
      {
        kind: 'bike' as const,
        tier: 1,
        radius: 0.85,
        pos: bike.root.position,
        yaw: bike.root.rotation.y,
        speed: bike.speed,
        stop: () => {
          bike.speed *= 0.2;
        },
        launch: (vx: number, vy: number, vz: number) => bike.launch(vx, vy, vz),
        rider: isBiking ? activeActor : npcBiker,
      },
    ];

    // 1. Vehicle <-> Vehicle collisions (vehicles occupy real space; bigger moving vehicle launches smaller vehicle + rider!)
    for (let i = 0; i < vehicles.length; i++) {
      for (let j = i + 1; j < vehicles.length; j++) {
        const big = vehicles[i]; // sorted descending by tier: bus > car > bike
        const small = vehicles[j];
        if (Math.abs(big.pos.y - small.pos.y) > 1.8) continue;

        const dx = small.pos.x - big.pos.x;
        const dz = small.pos.z - big.pos.z;
        const minDist = big.radius + small.radius;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist && distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = minDist - dist;

          // Separate vehicles so they never clip through each other
          small.pos.x += nx * overlap * 0.8;
          small.pos.z += nz * overlap * 0.8;
          big.pos.x -= nx * overlap * 0.2;
          big.pos.z -= nz * overlap * 0.2;

          if (Math.abs(big.speed) > 1.8 && small.launch) {
            const bigDirSign = big.speed >= 0 ? 1 : -1;
            const hitDirX = Math.sin(big.yaw) * bigDirSign;
            const hitDirZ = Math.cos(big.yaw) * bigDirSign;
            const impact = THREE.MathUtils.clamp(Math.abs(big.speed) * 1.15, 7.5, 16);
            small.launch(hitDirX * impact, 12.5 + Math.random() * 2.5, hitDirZ * impact);
            if (small.rider && small.rider !== activeActor) {
              const lines = t().vehicleLaunchLines;
              small.rider.dialogueCloud.showTemporaryLine(
                lines[Math.floor(Math.random() * lines.length)],
                3.4
              );
            }
          } else {
            // Smaller vehicle bumped a bigger parked/slow vehicle -> bounce off cleanly
            small.stop();
          }
        }
      }
    }

    // 2. Vehicle <-> Bunny on foot collisions (moving vehicles launch bunnies flying into the sky!)
    for (const v of vehicles) {
      for (let i = 0; i < rabbits.length; i++) {
        const actor = rabbits[i];
        const isPlayer = i === activeIndex;
        if (!isPlayer && actor.indoorRoom !== null) continue;
        const onAnyVehicle =
          actor.isNpcDriving ||
          actor.isNpcBiking ||
          actor.isOnBus ||
          actor.isOnOutdoorRide ||
          actor.vehicleTransition?.phase === 'boarding' ||
          actor.vehicleTransition?.phase === 'dismounting' ||
          (isPlayer && (boats.rowing || isDriving || isBiking || onBusAsPlayer));
        if (onAnyVehicle || actor.photoPoseActive || (!isPlayer && actor.staysAtHome)) continue;

        const rPos = actor.doll.root.position;
        if (Math.abs(rPos.y - v.pos.y) > 1.6) continue;

        const dx = rPos.x - v.pos.x;
        const dz = rPos.z - v.pos.z;
        const minDist = v.radius + 0.45 * (actor.doll.config.scale ?? 1);
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist && distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const nz = dz / dist;
          const push = minDist - dist;
          rPos.x += nx * push;
          rPos.z += nz * push;

          // Post-dismount grace period: never immediately launch a bunny that just got off a vehicle!
          if (actor.vehicleSafeTimer > 0) continue;

          if (Math.abs(v.speed) > 2.0) {
            const dirSign = v.speed >= 0 ? 1 : -1;
            const hitDirX = Math.sin(v.yaw) * dirSign;
            const hitDirZ = Math.cos(v.yaw) * dirSign;
            const launchSpeed = THREE.MathUtils.clamp(Math.abs(v.speed) * 1.15, 7.5, 16);
            if (isPlayer) {
              if (isRoasting) stopRoasting();
    if (isFishing) stopFishing();
              if (playerSpinnerSeatIndex >= 0) exitSpinner(false);
              if (playerSwingSeatIndex >= 0) exitSwing(false);
              if (playerSeesawSeatIndex >= 0) exitSeesaw(false);
              if (playerPlazaBenchSeatIndex >= 0) exitPlazaBench(false);
    if (playerAuroraBedIndex >= 0) exitAuroraBed(false);
              actor.velocity.set(0, 0, 0);
              actor.knockVelocity.set(hitDirX * launchSpeed, 0, hitDirZ * launchSpeed);
              actor.verticalVelocity = 12.5 + v.tier * 1.2;
              actor.isGrounded = false;
              if (inventory.getEquipped(actor.doll.config.id).neckFace === 'neck_red_scarf') {
                thorScarf.trigger(actor);
              }
            } else if (actor.knockedDownTimer <= 0.4) {
              cancelNpcBbq(actor);
              cancelNpcPond(actor);
              cancelNpcPlazaBench(actor);
              actor.knockVelocity.set(hitDirX * launchSpeed, 0, hitDirZ * launchSpeed);
              actor.verticalVelocity = 12.0 + v.tier * 1.4;
              actor.isGrounded = false;
              actor.knockedDownTimer = actor.doll.config.id === 'bluebell' ? 3.8 : 2.8;
              if (inventory.getEquipped(actor.doll.config.id).neckFace === 'neck_red_scarf') {
                thorScarf.trigger(actor);
              } else {
                const lines = t().hitByVehicleLines;
                actor.dialogueCloud.showTemporaryLine(
                  lines[Math.floor(Math.random() * lines.length)],
                  3.2
                );
              }
            }
          }
        }
      }
    }

    weddingCamera.update(dt, elapsed);
    const focusPos = isWeddingPhotoActive ? photoStageCenter : activePos;

    // Continuous spin boost while holding R or the Accelerate button (inside or outside the spinner)
    if (isSpinKeyHeld && showSpinnerPrompt) {
      village.spinner.boost(dt * 4.8);
    }

    updateNpcPlaygroundAi(dt);
    updateFerrisWheelQueueAndBoarding(dt, elapsed);
    updateHotAirBalloonRiders(dt, elapsed);

    village.update(dt, elapsed, focusPos, {
      rabbits,
      activeRabbit: activeActor,
      wangDoll: balloonCouple.wang,
      leungDoll: balloonCouple.leung,
      isWangBusy: balloonCouple.isWangActive() || founderPatrolEvent.isActive(),
      isLeungBusy: balloonCouple.isLeungActive() || founderPatrolEvent.isActive(),
    });
    syncFerrisRidersToCapsules(dt, elapsed);
    syncBalloonRidersToBaskets(dt, elapsed);

    // Keep seated spinner riders synced tightly after village.update advances the disk rotation
    if (playerSpinnerSeatIndex >= 0) {
      syncPlayerToSpinnerSeat(activeActor, dt, true);
    }

    // Keep seated swing riders locked to their swinging seats with zero frame lag (including 360° loops!)
    for (let sIdx = 0; sIdx < village.swingSet.seats.length; sIdx++) {
      if (swingLineCooldowns[sIdx] > 0) {
        swingLineCooldowns[sIdx] = Math.max(0, swingLineCooldowns[sIdx] - dt);
      }
      const looping = village.swingSet.isLooping(sIdx);
      const energyRatio = village.swingSet.getEnergyRatio(sIdx);
      if (!looping && energyRatio < 0.85) {
        swingWasLooping[sIdx] = false;
      }
      if (playerSwingSeatIndex === sIdx) {
        syncActorToSwingSeat(activeActor, sIdx);
      } else {
        const occ = getSwingOccupant(sIdx);
        if (occ) {
          syncActorToSwingSeat(occ, sIdx);
          // Prevent an NPC from hopping off mid-air during high swings or 360° loops
          if (energyRatio > 0.45) {
            occ.parkTimer = Math.max(occ.parkTimer, 1.8);
          }
        }
      }
    }

    // Keep seesaw riders locked to their seats (plus any Giant B catapult arc) with zero frame lag
    for (let sIdx = 0; sIdx < village.seesaw.seats.length; sIdx++) {
      if (seesawLineCooldowns[sIdx] > 0) {
        seesawLineCooldowns[sIdx] = Math.max(0, seesawLineCooldowns[sIdx] - dt);
      }
      const rider = getSeesawRider(sIdx);
      if (!rider) {
        village.seesaw.clearSeatBounce(sIdx);
        continue;
      }
      syncActorToSeesawSeat(rider, sIdx);
      if (playerSeesawSeatIndex !== sIdx) {
        if (rider.seesawBounceY > 0.05 || village.seesaw.getPowerRatio() > 0.25) {
          rider.parkTimer = Math.max(rider.parkTimer, 2.2);
        }
      }
      const launchPower = village.seesaw.consumeLaunchPower(sIdx);
      if (launchPower > 0 && seesawLineCooldowns[sIdx] <= 0) {
        const sTr = t().seesaw;
        const lines = launchPower >= 1.15 ? sTr.megaBounceLines : sTr.bounceLines;
        rider.dialogueCloud.showTemporaryLine(pickSpinnerLine(lines), 2.8);
        if (playerSeesawSeatIndex === sIdx) {
          playerSpinnerCloudTimer = Math.max(playerSpinnerCloudTimer, 2.8);
        }
        seesawLineCooldowns[sIdx] = 1.6;
      }
    }

    // Update dizziness buildup & fling any rider (player or NPC) backwards off the merry-go-round!
    if (playerSpinnerCloudTimer > 0) {
      playerSpinnerCloudTimer = Math.max(0, playerSpinnerCloudTimer - dt);
    }
    const spinnerSpeed = village.spinner.getSpeed();
    const spinnerTr = t().spinner;
    for (let i = 0; i < rabbits.length; i++) {
      const actor = rabbits[i];
      const isPlayer = i === activeIndex;
      const isRidingSpinner = isPlayer
        ? playerSpinnerSeatIndex >= 0
        : actor.parkState === 'playing' && actor.parkSpotKind === 'spinner';

      if (isRidingSpinner) {
        if (spinnerSpeed > SPINNER_DIZZY_START_SPEED) {
          const speedRatio =
            (spinnerSpeed - SPINNER_DIZZY_START_SPEED) /
            Math.max(0.01, village.spinner.maxSpeed - SPINNER_DIZZY_START_SPEED);
          actor.dizzy = Math.min(1, actor.dizzy + dt * (0.14 + speedRatio * 0.58));

          if (actor.dizzy >= 0.35 && actor.dizzyLineStage < 1) {
            actor.dizzyLineStage = 1;
            actor.dialogueCloud.showTemporaryLine(pickSpinnerLine(spinnerTr.dizzyLines1), 2.8);
            if (isPlayer) playerSpinnerCloudTimer = Math.max(playerSpinnerCloudTimer, 2.8);
          } else if (actor.dizzy >= 0.72 && actor.dizzyLineStage < 2) {
            actor.dizzyLineStage = 2;
            actor.dialogueCloud.showTemporaryLine(pickSpinnerLine(spinnerTr.dizzyLines2), 2.8);
            if (isPlayer) playerSpinnerCloudTimer = Math.max(playerSpinnerCloudTimer, 2.8);
          }

          if (actor.dizzy >= 1) {
            // Compute outward backward direction (riders face inward toward the center hub)
            const rPos = actor.doll.root.position;
            let outX = rPos.x - village.spinner.center.x;
            let outZ = rPos.z - village.spinner.center.z;
            const outLen = Math.hypot(outX, outZ);
            if (outLen > 1e-4) {
              outX /= outLen;
              outZ /= outLen;
            } else {
              outX = 1;
              outZ = 0;
            }
            // Slight tangent flair (18%) mixed with strong outward backward throw (82%)
            const tanX = outZ;
            const tanZ = -outX;
            let dirX = outX * 0.88 + tanX * 0.18;
            let dirZ = outZ * 0.88 + tanZ * 0.18;
            const dirLen = Math.hypot(dirX, dirZ) || 1;
            dirX /= dirLen;
            dirZ /= dirLen;

            const launchSpeed = Math.min(17.5, 9.2 + spinnerSpeed * 0.44);
            const launchVy = 8.4 + Math.random() * 2.2;

            // Face inward slightly so the tumble pitches them dramatically backward
            actor.doll.root.rotation.y = Math.atan2(-outX, -outZ);
            actor.knockVelocity.set(dirX * launchSpeed, 0, dirZ * launchSpeed);
            actor.verticalVelocity = launchVy;
            actor.isGrounded = false;
            actor.dizzyLineStage = 0;
            actor.dialogueCloud.showTemporaryLine(pickSpinnerLine(spinnerTr.flingLines), 3.4);

            if (isPlayer) {
              playerSpinnerSeatIndex = -1;
              isSpinKeyHeld = false;
              actor.velocity.set(0, 0, 0);
              playerSpinnerKnockedTimer = 3.2;
              playerSpinnerCloudTimer = 3.4;
              actor.dizzy = 0.92;
              updateSpinnerHudText();
            } else {
              cancelNpcPark(actor);
              actor.parkCooldown = 12 + Math.random() * 6;
              actor.knockedDownTimer = 3.6 + Math.random() * 0.8;
              actor.dizzy = 0.88;
            }
          }
        } else {
          actor.dizzy = Math.max(0, actor.dizzy - dt * 0.24);
          if (actor.dizzy < 0.2) actor.dizzyLineStage = 0;
        }
      } else if (actor.dizzy > 0) {
        const ferrisState = ferrisRiders.get(actor);
        const isRidingFerrisTurbo =
          ferrisState?.phase === 'riding' && village.londonEye.getAngularSpeed() > 1.35;
        if (!isRidingFerrisTurbo) {
          const isKnocked = isPlayer ? playerSpinnerKnockedTimer > 0 : actor.knockedDownTimer > 0;
          actor.dizzy = Math.max(0, actor.dizzy - dt * (isKnocked ? 0.24 : 0.65));
          if (actor.dizzy === 0) actor.dizzyLineStage = 0;
        }
      }
    }

    // Refresh spinner status HUD while visible
    if (showSpinnerPrompt) {
      spinnerHudRefreshTimer -= dt;
      if (spinnerHudRefreshTimer <= 0) {
        spinnerHudRefreshTimer = 0.1;
        updateSpinnerHudText();
      }
    }

    // Refresh swing status HUD while visible
    if (showSwingPrompt) {
      swingHudRefreshTimer -= dt;
      if (swingHudRefreshTimer <= 0) {
        swingHudRefreshTimer = 0.12;
        updateSwingHudText();
      }
    }

    // Refresh seesaw status HUD while visible
    if (showSeesawPrompt) {
      seesawHudRefreshTimer -= dt;
      if (seesawHudRefreshTimer <= 0) {
        seesawHudRefreshTimer = 0.12;
        updateSeesawHudText();
      }
    }

    // Refresh Ferris wheel status HUD (height & sequential boarding progress) while visible
    if (showFerrisPrompt) {
      ferrisHudRefreshTimer -= dt;
      if (ferrisHudRefreshTimer <= 0) {
        ferrisHudRefreshTimer = 0.2;
        updateFerrisHudText();
      }
    }

    // Refresh Hot Air Balloon HUD (altitude & flight phase) while visible
    if (showBalloonPrompt) {
      balloonHudRefreshTimer -= dt;
      if (balloonHudRefreshTimer <= 0) {
        balloonHudRefreshTimer = 0.2;
        updateBalloonHudText();
      }
    }

    // Apply subtle camera wobble & dizzy vignette for the active player rabbit
    const playerDizzy = activeActor.dizzy;
    followCamera.dizzyAmount = playerDizzy;
    if (playerDizzy > 0.02) {
      dizzyVignetteAngle = (dizzyVignetteAngle + dt * (28 + playerDizzy * 145)) % 360;
      const scale = 1.04 + Math.sin(elapsed * (4 + playerDizzy * 7)) * 0.03 * playerDizzy;
      dizzyVignetteEl.style.opacity = String(THREE.MathUtils.clamp(playerDizzy * 0.88, 0, 0.88));
      dizzyVignetteEl.style.transform = `rotate(${dizzyVignetteAngle.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    } else if (dizzyVignetteEl.style.opacity !== '0') {
      dizzyVignetteEl.style.opacity = '0';
    }

    // Smoothly frame 王柏然 & 梁敏嬋 right after auto-disembarking the balloon with them
    if (balloonCoupleDisembarkCamTimer > 0) {
      if (
        followCamera.isDragging() ||
        (!isPlayerOnHotAirBalloon() && activeActor.velocity.lengthSq() > 0.04)
      ) {
        balloonCoupleDisembarkCamTimer = 0;
      } else {
        balloonCoupleDisembarkCamTimer = Math.max(0, balloonCoupleDisembarkCamTimer - dt);
        const camAlpha = 1 - Math.exp(-3.4 * dt);
        // Wide side-angle over-the-shoulder yaw (~49°) so the player's body stays clear and
        // 王柏然 & 梁敏嬋's disembark kiss is framed cleanly in profile
        const targetCamYaw = balloonCoupleDisembarkFaceYaw + Math.PI + 0.85;
        const yawDiff = Math.atan2(
          Math.sin(targetCamYaw - followCamera.yaw),
          Math.cos(targetCamYaw - followCamera.yaw)
        );
        followCamera.yaw += yawDiff * camAlpha;
        followCamera.pitch += (0.24 - followCamera.pitch) * camAlpha;
        followCamera.distance += (6.6 - followCamera.distance) * camAlpha;
      }
    }

    // Keep camera stable (no high-speed yaw spinning!) while riding or knocked down from the spinner
    if (
      isLockBackMode &&
      !isWeddingPhotoActive &&
      balloonCoupleDisembarkCamTimer <= 0 &&
      playerSpinnerSeatIndex === -1 &&
      !isPlayerOnFerrisWheel() &&
      playerSpinnerKnockedTimer <= 0
    ) {
      followCamera.followBackYaw(getActiveFacingYaw(), dt);
    } else if (playerSpinnerSeatIndex >= 0 && !followCamera.isDragging() && playerDizzy > 0.05) {
      followCamera.yaw += dt * (0.28 + playerDizzy * 0.95);
    }
    let cameraTargetPos = focusPos;
    if (playerSpinnerSeatIndex >= 0) {
      cameraTargetPos = village.spinner.center;
    } else if (playerSwingSeatIndex >= 0) {
      const seat = village.swingSet.seats[playerSwingSeatIndex];
      const lift = THREE.MathUtils.clamp(village.swingSet.getEnergyRatio(playerSwingSeatIndex) * 1.4, 0, 1.8);
      swingCamTarget.set(seat.restPos.x, seat.restPos.y + lift, seat.restPos.z);
      cameraTargetPos = swingCamTarget;
    } else if (playerSeesawSeatIndex >= 0) {
      const maxBounce = Math.max(
        village.seesaw.getSeatBounce(0).y,
        village.seesaw.getSeatBounce(1).y
      );
      const lift = 0.65 + Math.min(maxBounce * 0.45, 4.2);
      seesawCamTarget.set(village.seesaw.center.x, village.seesaw.center.y + lift, village.seesaw.center.z);
      cameraTargetPos = seesawCamTarget;
    }
    let balloonCinema2dCloudsActive = false;
    let balloonCinemaLeungOnLeft = true;
    if (dojoRaidEvent.isActive() && lastDojoRaidCam) {
      const targetFov = getResponsiveFov() * lastDojoRaidCam.fovScale;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-3.8 * dt));
        camera.updateProjectionMatrix();
      }
      followCamera.updateCinematic(
        lastDojoRaidCam.camPos,
        lastDojoRaidCam.lookAt,
        dt,
        lastDojoRaidCam.smoothSpeed
      );
    } else if (isProposalCinematicActive() && ferrisProposal.bigB) {
      const targetFov = getResponsiveFov() * 0.78;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-3.5 * dt));
        camera.updateProjectionMatrix();
      }

      const bigBPos = ferrisProposal.bigB.doll.root.position;
      const hubPos = village.londonEye.hubWorldPos;
      let dirX = bigBPos.x - hubPos.x;
      let dirZ = bigBPos.z - hubPos.z;
      const dirLen = Math.hypot(dirX, dirZ);
      if (dirLen < 0.8) {
        dirX = 0;
        dirZ = -1;
      } else {
        dirX /= dirLen;
        dirZ /= dirLen;
      }
      const sideX = -dirZ;
      const sideZ = dirX;
      const tCinema = ferrisProposal.timer;
      const dollyDist = 4.65 - Math.min(tCinema * 0.1, 0.75);
      const sideOffset = 1.45 + Math.sin(tCinema * 0.42) * 0.75;

      proposalCinemaCamPos.set(
        bigBPos.x + dirX * dollyDist + sideX * sideOffset,
        bigBPos.y + 1.12,
        bigBPos.z + dirZ * dollyDist + sideZ * sideOffset
      );
      const minCamY =
        Math.max(
          getTerrainHeight(proposalCinemaCamPos.x, proposalCinemaCamPos.z),
          getLondonEyeFloorHeight(proposalCinemaCamPos.x, proposalCinemaCamPos.z)
        ) + 0.75;
      if (proposalCinemaCamPos.y < minCamY) {
        proposalCinemaCamPos.y = minCamY;
      }

      proposalCinemaLookAt.set(
        bigBPos.x * 0.76 + hubPos.x * 0.24,
        bigBPos.y + 2.25,
        bigBPos.z * 0.76 + hubPos.z * 0.24
      );
      followCamera.updateCinematic(proposalCinemaCamPos, proposalCinemaLookAt, dt, 2.8);
    } else if (playerAuroraBedIndex >= 0 && playerAuroraBedTimer >= AURORA_FIRST_PERSON_DELAY) {
      const bed = village.auroraIglooBeds[playerAuroraBedIndex];
      if (bed) {
        const targetFov = getResponsiveFov() * 1.15;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-3.2 * dt));
          camera.updateProjectionMatrix();
        }
        auroraCinemaCamPos.copy(bed.firstPersonCamPos);
        auroraCinemaLookAt.set(
          bed.firstPersonLookAt.x + Math.sin(elapsed * 0.2) * 1.4,
          bed.firstPersonLookAt.y,
          bed.firstPersonLookAt.z + Math.cos(elapsed * 0.17) * 1.4
        );
        followCamera.updateCinematic(auroraCinemaCamPos, auroraCinemaLookAt, dt, 2.6);
      }
    } else if (
      (balloonCinemaCamEnabled || balloonCouplePhoto.stage !== 'idle') &&
      playerRidingBalloon &&
      playerBalloonSt !== undefined &&
      balloonCouple.getRidingBalloonIndex() === playerBalloonSt.balloonIndex
    ) {
      // Hide the player's character during auto-cam and during first-person photo aiming/snapping,
      // while showing the full player rabbit in third-person during asking/accepting/thanks!
      const hideActorForBalloonCam =
        balloonCouplePhoto.stage === 'idle' ||
        balloonCouplePhoto.stage === 'aiming' ||
        balloonCouplePhoto.stage === 'snapping' ||
        balloonCouplePhoto.stage === 'viewing';
      syncBalloonCinemaActorVisibility(hideActorForBalloonCam, activeActor);

      const ridingBalloon = village.balloonField.balloons[playerBalloonSt.balloonIndex];
      const fwPhase = balloonFireworks.getPhase();
      const leungPos = balloonCouple.leung.root.position;
      const wangPos = balloonCouple.wang.root.position;
      const coupleMidX = (leungPos.x + wangPos.x) * 0.5;
      const coupleMidY = (leungPos.y + wangPos.y) * 0.5;
      const coupleMidZ = (leungPos.z + wangPos.z) * 0.5;

      let targetFovScale = 0.96;
      let camSmooth = 3.2;
      let lookSmooth: number | null = null;

      if (
        (fwPhase === 'walking' || fwPhase === 'throwing' || fwPhase === 'preparing') &&
        balloonFireworks.getLauncherWorldPosition(balloonCinemaLauncherTmp)
      ) {
        // Movie-mode cutaway onto the rabbit carrying & setting up the red firework crate!
        let toBx = coupleMidX - balloonCinemaLauncherTmp.x;
        let toBz = coupleMidZ - balloonCinemaLauncherTmp.z;
        const toBLen = Math.hypot(toBx, toBz) || 1;
        toBx /= toBLen;
        toBz /= toBLen;
        const sideX = -toBz;
        const sideZ = toBx;

        const cutawayDist = fwPhase === 'preparing' ? 4.35 : 5.8;
        const cutawayHeight = fwPhase === 'preparing' ? 1.85 : 2.3;
        const cutawayLookY = fwPhase === 'preparing' ? 0.78 : 1.3;
        balloonCinemaCamPos.set(
          balloonCinemaLauncherTmp.x + toBx * cutawayDist + sideX * 1.35,
          balloonCinemaLauncherTmp.y + cutawayHeight,
          balloonCinemaLauncherTmp.z + toBz * cutawayDist + sideZ * 1.35
        );
        const minCamY = getTerrainHeight(balloonCinemaCamPos.x, balloonCinemaCamPos.z) + 0.9;
        if (balloonCinemaCamPos.y < minCamY) {
          balloonCinemaCamPos.y = minCamY;
        }
        balloonCinemaLookAt.set(
          balloonCinemaLauncherTmp.x,
          balloonCinemaLauncherTmp.y + cutawayLookY,
          balloonCinemaLauncherTmp.z
        );
        targetFovScale = fwPhase === 'preparing' ? 0.84 : 0.88;
        camSmooth = 5.4;
      } else if (
        fwPhase === 'launching' ||
        fwPhase === 'celebrating' ||
        (balloonFireworks.isFireworksVisible() && balloonCouplePhoto.stage === 'idle')
      ) {
        // Right in the center between 梁敏嬋 & 王柏然 framing the giant fireworks over town center!
        balloonFireworks.getFireworkCenter(balloonCinemaFwTmp);
        let toFwX = balloonCinemaFwTmp.x - coupleMidX;
        let toFwZ = balloonCinemaFwTmp.z - coupleMidZ;
        const toFwLen = Math.hypot(toFwX, toFwZ) || 1;
        toFwX /= toFwLen;
        toFwZ /= toFwLen;

        balloonCinemaCamPos.set(
          coupleMidX - toFwX * 0.55,
          coupleMidY + 1.92,
          coupleMidZ - toFwZ * 0.55
        );
        balloonCinemaLookAt.set(
          balloonCinemaFwTmp.x,
          balloonCinemaFwTmp.y + 2.5,
          balloonCinemaFwTmp.z
        );
        targetFovScale = 1.06;
        camSmooth = 2.8;
      } else if (
        balloonCouplePhoto.stage === 'aiming' ||
        balloonCouplePhoto.stage === 'snapping' ||
        balloonCouplePhoto.stage === 'viewing'
      ) {
        // Character's FIRST-PERSON view through the camera lens facing 王柏然 & 梁敏嬋!
        const pPos = activeActor.doll.root.position;
        let fromCoupleX = pPos.x - coupleMidX;
        let fromCoupleZ = pPos.z - coupleMidZ;
        const rawDist = Math.hypot(fromCoupleX, fromCoupleZ);
        if (rawDist > 0.05) {
          fromCoupleX /= rawDist;
          fromCoupleZ /= rawDist;
        } else {
          fromCoupleX = 0;
          fromCoupleZ = 1;
        }
        // Keep enough focal distance (>= 2.15m) so both 王柏然 & 梁敏嬋 fit comfortably side-by-side in frame
        const lensDist = Math.max(rawDist, 2.15);
        balloonCinemaCamPos.set(
          coupleMidX + fromCoupleX * lensDist,
          coupleMidY + 1.28,
          coupleMidZ + fromCoupleZ * lensDist
        );
        balloonCinemaLookAt.set(coupleMidX, coupleMidY + 1.12, coupleMidZ);
        targetFovScale = 1.0;
        camSmooth = 7.8;
      } else if (balloonCouplePhoto.stage !== 'idle') {
        // THIRD-PERSON wide/medium basket shot framing the player rabbit + 王柏然 & 梁敏嬋
        // across photo taking and the champagne shake, pop, pour, and three-way toast!
        const pPos = activeActor.doll.root.position;
        const midX = (coupleMidX + pPos.x) * 0.5;
        const midY = (coupleMidY + pPos.y) * 0.5;
        const midZ = (coupleMidZ + pPos.z) * 0.5;
        let dx = coupleMidX - pPos.x;
        let dz = coupleMidZ - pPos.z;
        const dLen = Math.hypot(dx, dz) || 1;
        dx /= dLen;
        dz /= dLen;
        const sideX = -dz;
        const sideZ = dx;

        const stg = balloonCouplePhoto.stage;
        if (stg === 'champagneShake' || stg === 'champagnePop') {
          // Closer 3/4 celebratory angle emphasizing the bottle shaking, flying cork & golden foam spray!
          const dist = stg === 'champagnePop' ? 5.65 : 5.15;
          const height = stg === 'champagnePop' ? 2.15 : 1.95;
          const lookY = stg === 'champagnePop' ? 1.52 : 1.24;
          balloonCinemaCamPos.set(
            midX + sideX * dist - dx * 0.95,
            midY + height,
            midZ + sideZ * dist - dz * 0.95
          );
          balloonCinemaLookAt.set(
            THREE.MathUtils.lerp(pPos.x, coupleMidX, 0.36),
            midY + lookY,
            THREE.MathUtils.lerp(pPos.z, coupleMidZ, 0.36)
          );
          targetFovScale = stg === 'champagnePop' ? 0.96 : 0.92;
          camSmooth = 3.4;
        } else if (
          stg === 'champagnePourLeung' ||
          stg === 'champagnePourWang' ||
          stg === 'champagnePourSelf'
        ) {
          // Warm medium shot clearly showing the golden stream pouring into each crystal flute!
          const focusPos =
            stg === 'champagnePourLeung'
              ? leungPos
              : stg === 'champagnePourWang'
                ? wangPos
                : pPos;
          const sideSign = stg === 'champagnePourWang' ? -1 : 1;
          balloonCinemaCamPos.set(
            midX + sideX * sideSign * 4.95,
            midY + 2.02,
            midZ + sideZ * sideSign * 4.95
          );
          balloonCinemaLookAt.set(
            THREE.MathUtils.lerp(midX, focusPos.x, 0.4),
            midY + 1.18,
            THREE.MathUtils.lerp(midZ, focusPos.z, 0.4)
          );
          targetFovScale = 0.92;
          camSmooth = 3.0;
        } else if (stg === 'champagneToast') {
          // Gentle romantic cinematic orbit framing all three clinking glasses ("三人乾杯")!
          const toastFrac = THREE.MathUtils.clamp(
            1 - balloonCouplePhoto.timer / balloonCouplePhoto.stageDuration,
            0,
            1
          );
          const sweepAng = (toastFrac - 0.5) * 0.85;
          const baseAng = Math.atan2(sideZ, sideX) + sweepAng;
          const radius = 5.35;
          balloonCinemaCamPos.set(
            midX + Math.cos(baseAng) * radius,
            midY + 2.08 + Math.sin(toastFrac * Math.PI) * 0.22,
            midZ + Math.sin(baseAng) * radius
          );
          balloonCinemaLookAt.set(midX, midY + 1.24, midZ);
          targetFovScale = 0.96;
          camSmooth = 2.8;
        } else {
          balloonCinemaCamPos.set(midX + sideX * 6.3, midY + 2.35, midZ + sideZ * 6.3);
          balloonCinemaLookAt.set(midX, midY + 1.25, midZ);
          targetFovScale = 1.02;
          camSmooth = stg === 'asking' ? 1.25 : 2.6;
        }
      } else {
        // Default scenic lock: centered symmetrically right between 梁敏嬋 & 王柏然!
        // Compute exact outward normal perpendicular to the line connecting them so both frame the view evenly.
        if (ridingBalloon) {
          ridingBalloon.getWorldPosition(balloonCinemaBasketTmp);
        } else {
          balloonCinemaBasketTmp.set(coupleMidX, coupleMidY, coupleMidZ);
        }
        const radialX = coupleMidX - balloonCinemaBasketTmp.x;
        const radialZ = coupleMidZ - balloonCinemaBasketTmp.z;
        const sepX = wangPos.x - leungPos.x;
        const sepZ = wangPos.z - leungPos.z;
        const sepLen = Math.hypot(sepX, sepZ);
        let outX: number;
        let outZ: number;
        if (sepLen > 0.05) {
          outX = -sepZ / sepLen;
          outZ = sepX / sepLen;
          if (outX * radialX + outZ * radialZ < 0) {
            outX = -outX;
            outZ = -outZ;
          }
        } else {
          const rLen = Math.hypot(radialX, radialZ) || 1;
          outX = radialX / rLen;
          outZ = radialZ / rLen;
        }

        const passedFerris =
          ridingBalloon !== undefined &&
          ridingBalloon.getAltitude() > 8.0 &&
          (balloonCinemaBasketTmp.x < 4.0 || balloonCinemaBasketTmp.z < 46.0);

        if (
          !ridingBalloon ||
          ridingBalloon.getPhase() === 'docked' ||
          ridingBalloon.getAltitude() < 2.0
        ) {
          balloonCinemaFerrisTracked.clear();
          balloonCinemaFerrisTarget = null;
          balloonCinemaFerrisHoldTimer = 0;
        }

        const inFerrisShowcaseZone =
          balloonCinemaCamEnabled &&
          ridingBalloon !== undefined &&
          ridingBalloon.getAltitude() >= 16.5 &&
          !passedFerris;

        if (inFerrisShowcaseZone) {
          if (balloonCinemaFerrisTarget) {
            const tSt = ferrisRiders.get(balloonCinemaFerrisTarget);
            if (
              !tSt ||
              tSt.phase !== 'riding' ||
              village.londonEye.getCapsuleHeight(tSt.capsuleIndex) < FERRIS_WAVE_MIN_HEIGHT ||
              balloonCinemaFerrisHoldTimer <= 0
            ) {
              balloonCinemaFerrisTarget = null;
            } else {
              balloonCinemaFerrisHoldTimer -= dt;
            }
          }
          if (!balloonCinemaFerrisTarget && balloonCinemaFerrisTracked.size < 3) {
            let bestCandidate: RabbitActor | null = null;
            let bestDistSq = BALLOON_FERRIS_WAVE_DIST * BALLOON_FERRIS_WAVE_DIST;
            for (const [r, rSt] of ferrisRiders.entries()) {
              if (rSt.phase !== 'riding') continue;
              if (balloonCinemaFerrisTracked.has(r)) continue;
              if (village.londonEye.getCapsuleHeight(rSt.capsuleIndex) < FERRIS_WAVE_MIN_HEIGHT) continue;
              const dSq = r.doll.root.position.distanceToSquared(balloonCinemaBasketTmp);
              if (dSq < bestDistSq) {
                bestDistSq = dSq;
                bestCandidate = r;
              }
            }
            if (bestCandidate) {
              balloonCinemaFerrisTarget = bestCandidate;
              balloonCinemaFerrisTracked.add(bestCandidate);
              balloonCinemaFerrisHoldTimer = 3.8;
              const rabbitDisplayName =
                t().rabbitNames[bestCandidate.doll.config.id] ?? bestCandidate.doll.config.name;
              balloonCouple.greetFerrisRabbit(rabbitDisplayName, true, bestCandidate.doll.root.position);
              const coupleLines =
                getLocale() === 'en' ? FERRIS_WAVE_COUPLE_LINES_EN : FERRIS_WAVE_COUPLE_LINES_ZH;
              bestCandidate.dialogueCloud.showTemporaryLine(
                coupleLines[Math.floor(Math.random() * coupleLines.length)],
                3.8
              );
              coupleBalloonWaveCooldowns.set(bestCandidate, elapsed + 16 + Math.random() * 6);
            }
          }
        } else {
          balloonCinemaFerrisTarget = null;
        }

        if (balloonCinemaFerrisTarget) {
          const targetPos = balloonCinemaFerrisTarget.doll.root.position;
          let toPodX = targetPos.x - balloonCinemaBasketTmp.x;
          let toPodZ = targetPos.z - balloonCinemaBasketTmp.z;
          const toPodLen = Math.hypot(toPodX, toPodZ) || 1;
          toPodX /= toPodLen;
          toPodZ /= toPodLen;

          // Lean head & camera sightline cleanly OUTSIDE the 3.1m wicker basket rim toward the Ferris pod
          // so looking level or downward to greet rabbits is never obstructed by the basket edge!
          const lookingDown = targetPos.y < balloonCinemaBasketTmp.y + 2.2;
          const leanOutDist = lookingDown ? 2.15 : 1.95;
          balloonCinemaCamPos.set(
            balloonCinemaBasketTmp.x + toPodX * leanOutDist,
            balloonCinemaBasketTmp.y + 1.85,
            balloonCinemaBasketTmp.z + toPodZ * leanOutDist
          );
          balloonCinemaLookAt.set(targetPos.x, targetPos.y + 0.62, targetPos.z);
          targetFovScale = 0.56;
          camSmooth = 2.6;
          lookSmooth = 1.65;
        } else {
          const targetLookDown = passedFerris ? 1 : 0;
          balloonCinemaLookDownBlend +=
            (targetLookDown - balloonCinemaLookDownBlend) * (1 - Math.exp(-1.4 * dt));

          const backDist = THREE.MathUtils.lerp(0.52, 0.28, balloonCinemaLookDownBlend);
          const camHeight = THREE.MathUtils.lerp(1.9, 2.08, balloonCinemaLookDownBlend);
          const lookDist = THREE.MathUtils.lerp(12.0, 17.5, balloonCinemaLookDownBlend);
          const lookY = THREE.MathUtils.lerp(
            coupleMidY + 1.45,
            Math.max(0.8, coupleMidY - 8.5),
            balloonCinemaLookDownBlend
          );

          balloonCinemaCamPos.set(
            coupleMidX - outX * backDist,
            coupleMidY + camHeight,
            coupleMidZ - outZ * backDist
          );
          balloonCinemaLookAt.set(
            coupleMidX + outX * lookDist,
            lookY,
            coupleMidZ + outZ * lookDist
          );
          targetFovScale = THREE.MathUtils.lerp(0.94, 0.98, balloonCinemaLookDownBlend);
          camSmooth = 3.2;
        }
      }

      if (!wasBalloonCinemaActive) {
        wasBalloonCinemaActive = true;
        balloonCinemaEnterBlend = 1.0;
        balloonCinemaExitBlend = 0;
      }
      if (balloonCinemaEnterBlend > 0) {
        balloonCinemaEnterBlend = Math.max(0, balloonCinemaEnterBlend - dt / 1.5);
      }
      const enterEase = 1 - balloonCinemaEnterBlend * balloonCinemaEnterBlend;

      // Eliminate velocity lag while riding the moving/rising balloon so the camera stays dead-center
      // between 梁敏嬋 & 王柏然 and never drops below the basket floor during takeoff!
      const isGroundCutaway =
        (fwPhase === 'walking' || fwPhase === 'throwing' || fwPhase === 'preparing') &&
        balloonFireworks.getLauncherWorldPosition(balloonCinemaLauncherTmp);
      const isSlowPhotoPullback =
        balloonCouplePhoto.stage === 'asking' ||
        balloonCouplePhoto.stage === 'accepting' ||
        balloonCouplePhoto.stage === 'thanks';
      if (balloonCinemaEnterBlend > 0) {
        camSmooth = THREE.MathUtils.lerp(1.65, camSmooth, enterEase);
      }
      if (!isGroundCutaway) {
        if (!isSlowPhotoPullback) {
          const distToDesired = camera.position.distanceTo(balloonCinemaCamPos);
          if (distToDesired < 2.4) {
            const lockT = THREE.MathUtils.clamp(1 - distToDesired / 2.4, 0, 1);
            camSmooth = THREE.MathUtils.lerp(camSmooth, 52.0, lockT * lockT * enterEase * enterEase);
          }
        }
        if (balloonCouplePhoto.stage === 'idle') {
          balloonCinema2dCloudsActive = true;
          const camFwdX = balloonCinemaLookAt.x - balloonCinemaCamPos.x;
          const camFwdZ = balloonCinemaLookAt.z - balloonCinemaCamPos.z;
          // Screen-right in Three.js XZ is forward × up = (-fwd.z, 0, fwd.x)
          const leungRelRight =
            (leungPos.x - wangPos.x) * -camFwdZ + (leungPos.z - wangPos.z) * camFwdX;
          balloonCinemaLeungOnLeft = leungRelRight < 0;
        }
      }

      const isFirstPersonCouplePhoto =
        balloonCouplePhoto.stage === 'aiming' ||
        balloonCouplePhoto.stage === 'snapping' ||
        balloonCouplePhoto.stage === 'viewing';

      const targetFov = getResponsiveFov() * targetFovScale;
      if (isFirstPersonCouplePhoto) {
        if (Math.abs(camera.fov - targetFov) > 0.01) {
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
        }
        // Lock 1:1 to the exact camera viewfinder pose (zero balloon-motion lag) so the live
        // first-person view during aiming & viewing matches the captured Polaroid photo identically!
        followCamera.snapCinematic(balloonCinemaCamPos, balloonCinemaLookAt);
      } else {
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          const fovSmooth =
            balloonCouplePhoto.stage === 'asking'
              ? 1.6
              : balloonCinemaFerrisTarget !== null
                ? 1.75
                : balloonCinemaEnterBlend > 0
                  ? 2.0
                  : 3.2;
          camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-fovSmooth * dt));
          camera.updateProjectionMatrix();
        }
        followCamera.updateCinematic(
          balloonCinemaCamPos,
          balloonCinemaLookAt,
          dt,
          camSmooth,
          lookSmooth ?? (balloonCinemaEnterBlend > 0 ? THREE.MathUtils.lerp(1.65, 3.2, enterEase) : 3.2)
        );
      }

      // Ka-cha! Snap the live first-person frame of 王柏然 & 梁敏嬋 straight into a Polaroid photo print!
      if (balloonCouplePhoto.pendingCapture) {
        balloonCouplePhoto.pendingCapture = false;
        balloonCouplePhoto.stage = 'viewing';
        followCamera.snapCinematic(balloonCinemaCamPos, balloonCinemaLookAt);
        activeActor.doll.triggerCameraFlash();
        sfxSystem.playCameraShutter(1.0);
        triggerScreenCameraFlash(180);

        // Hide speech clouds briefly for a crisp, clean Polaroid portrait
        balloonCouple.leung.dialogueCloud.hideImmediately(1.2);
        balloonCouple.wang.dialogueCloud.hideImmediately(1.2);
        activeActor.dialogueCloud.hideImmediately(1.2);
        try {
          const capturedDataUrl = captureFlashPhotoDataUrl(4.5);
          savedBalloonCouplePhotoUrl = capturedDataUrl;
          try {
            window.localStorage.setItem('rk_balloon_couple_photo_v1', capturedDataUrl);
          } catch {
            // Ignore localStorage quota errors for large canvas snapshots
          }
          balloonCouplePhoto.photoAwarded = false;
          const isEn = getLocale() === 'en';
          const caption = isEn
            ? 'Pak Yin ❤️ Man Sim · Starry Balloon Photo 🎈📸'
            : '王柏然 ❤️ 梁敏嬋 · 熱氣球星空合照 🎈📸';
          const closeLabel = isEn ? 'Save to Bag ✨' : '收入背包 ✨';
          if (balloonCouplePhoto.polaroidDelayTimeout !== null) {
            window.clearTimeout(balloonCouplePhoto.polaroidDelayTimeout);
          }
          if (balloonCouplePhoto.polaroidAutoStowTimeout !== null) {
            window.clearTimeout(balloonCouplePhoto.polaroidAutoStowTimeout);
            balloonCouplePhoto.polaroidAutoStowTimeout = null;
          }
          // Let the bright flash burst register cleanly before the Polaroid prints in!
          balloonCouplePhoto.polaroidDelayTimeout = window.setTimeout(() => {
            balloonCouplePhoto.polaroidDelayTimeout = null;
            if (balloonCouplePhoto.stage === 'viewing') {
              openPolaroidModal(
                capturedDataUrl,
                caption,
                closeLabel,
                'rabbit-kingdom-balloon-photo.png'
              );
              // Automatically shrink & stow the Polaroid into the backpack after a few seconds!
              balloonCouplePhoto.polaroidAutoStowTimeout = window.setTimeout(() => {
                balloonCouplePhoto.polaroidAutoStowTimeout = null;
                if (balloonCouplePhoto.stage === 'viewing' && isPolaroidOpen()) {
                  const stowActor = balloonCouplePhoto.actor;
                  stowPolaroidToBackpack(() => {
                    if (stowActor) {
                      awardBalloonCouplePhotoItem(stowActor);
                    }
                  });
                }
              }, 3200);
            }
          }, 190);
        } catch {
          // Ignore canvas export errors if any
        }
      }
    } else {
      if (wasBalloonCinemaActive) {
        wasBalloonCinemaActive = false;
        balloonCinemaExitBlend = 1.0;
        balloonCinemaEnterBlend = 0;
        balloonCinemaFerrisTarget = null;
      }
      if (!playerRidingBalloon) {
        balloonCinemaFerrisTracked.clear();
        balloonCinemaFerrisTarget = null;
        balloonCinemaFerrisHoldTimer = 0;
      }
      if (balloonCinemaExitBlend > 0) {
        balloonCinemaExitBlend = Math.max(0, balloonCinemaExitBlend - dt / 1.6);
      }
      const exitSmoothScale =
        balloonCinemaExitBlend > 0
          ? THREE.MathUtils.lerp(1.0, 0.18, balloonCinemaExitBlend * balloonCinemaExitBlend)
          : 1.0;

      syncBalloonCinemaActorVisibility(false, activeActor);
      const baseFov = getResponsiveFov();
      if (Math.abs(camera.fov - baseFov) > 0.05) {
        const fovReturnSmooth = balloonCinemaExitBlend > 0 ? 2.0 : 5.0;
        camera.fov = THREE.MathUtils.lerp(camera.fov, baseFov, 1 - Math.exp(-fovReturnSmooth * dt));
        camera.updateProjectionMatrix();
      }
      followCamera.update(cameraTargetPos, dt, false, exitSmoothScale);
    }
    syncBalloonCinema2dClouds(balloonCinema2dCloudsActive, balloonCinemaLeungOnLeft);

    // Periodic distance-based LOD & fog culling (~5 Hz) using camera.position
    if (elapsed - lastLodUpdate >= 0.18) {
      lastLodUpdate = elapsed;
      const lodCfg = getQualityConfig(qualityPreset);
      village.updateLod(camera.position, lodCfg.detailCullDistance, lodCfg.objectCullDistance);
      const detailSq = lodCfg.detailCullDistance * lodCfg.detailCullDistance;
      const shadowDist = Math.min(lodCfg.detailCullDistance, 42);
      const shadowSq = shadowDist * shadowDist;
      const cullSq = lodCfg.objectCullDistance * lodCfg.objectCullDistance;
      for (let i = 0; i < rabbits.length; i++) {
        const actor = rabbits[i];
        if (i === activeIndex) {
          actor.doll.setLodState(true, true);
          continue;
        }
        if (actor.indoorRoom !== null) continue;
        const pos = actor.doll.root.position;
        const dx = pos.x - camera.position.x;
        const dz = pos.z - camera.position.z;
        const dSq = dx * dx + dz * dz;
        const inFogRange = dSq <= cullSq;
        actor.doll.root.visible = inFogRange;
        if (inFogRange) {
          actor.doll.setLodState(dSq <= detailSq, dSq <= shadowSq);
        }
      }
      // Distance shadow LOD for Lamborghini and Founder Couple
      {
        const lPos = lambo.root.position;
        const ldx = lPos.x - camera.position.x;
        const ldz = lPos.z - camera.position.z;
        lambo.setShadowsEnabled(ldx * ldx + ldz * ldz <= shadowSq);
      }
      {
        const leungPos = balloonCouple.leung.root.position;
        const dx = leungPos.x - camera.position.x;
        const dz = leungPos.z - camera.position.z;
        balloonCouple.leung.setShadowsEnabled(dx * dx + dz * dz <= shadowSq);
      }
      {
        const wangPos = balloonCouple.wang.root.position;
        const dx = wangPos.x - camera.position.x;
        const dz = wangPos.z - camera.position.z;
        balloonCouple.wang.setShadowsEnabled(dx * dx + dz * dz <= shadowSq);
      }
    }

    renderer.render(scene, camera);

    // Record any rabbit speech clouds that are visibly on-screen in this frame
    recordVisibleDialogueClouds();
  }

  if (import.meta.env.DEV) {
    const devRoom = new URLSearchParams(window.location.search).get('devRoom');
    if (devRoom === 'kitchen' || devRoom === 'bathroom') {
      const kitchenDoor = village.cottageDoors.find(
        (d) => d.kind === 'cottage' && d.interiorStyle === 'kitchen'
      );
      if (kitchenDoor) {
        enterCottage(kitchenDoor);
        if (devRoom === 'bathroom') {
          enterKitchenBathroom();
        }
      }
    } else if (devRoom === 'office') {
      const officeDoor = village.cottageDoors.find((d) => d.kind === 'office');
      if (officeDoor) {
        enterCottage(officeDoor);
      }
    }
  }

  animate();
}

init();
