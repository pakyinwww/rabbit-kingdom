import './style.css';
import * as THREE from 'three';
import {
  buildCottageVillage,
  CHRISTMAS_STALL,
  getChristmasStallDrinkSpots,
  resolveCircleCollisions,
  type CottageDoorSpot,
} from './world/CottageVillage';
import { buildCottageInterior } from './world/CottageInterior';
import { buildChapelInterior } from './world/ChapelInterior';
import {
  cancelNpcBbq,
  cancelNpcMulledWine,
  cancelNpcPark,
  cancelNpcPond,
  clearInteraction,
  createRabbitFamily,
  prepareRabbitForPhoto,
  releaseRabbitFromPhoto,
  resolveRabbitCollisions,
  setOnBluebellHit,
  stepRabbitTowardTarget,
  triggerBunnyShove,
  updateAutonomousRabbit,
  updateRabbitInteractions,
  type RabbitActor,
  type VehicleKind,
} from './entities/rabbitFamily';
import { ThorScarfEvent } from './entities/ThorScarfEvent';
import { WeddingCameraProp } from './entities/WeddingCameraProp';
import { LampRepairRoutine } from './entities/LampRepairRoutine';
import { ChristmasStallEvent } from './entities/ChristmasStallEvent';
import { RedCarpetCatwalkEvent } from './entities/RedCarpetCatwalkEvent';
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
import { InventorySystem } from './systems/InventorySystem';
import {
  BBQ_FOOD_TO_ITEM_ID,
  getItemDef,
  getItemName,
  type EquipmentSlot,
} from './data/items';
import { CozyCar } from './entities/CozyCar';
import { CozyBike } from './entities/CozyBike';
import { CozyBus } from './entities/CozyBus';
import { getTerrainHeight, POND_CENTER, POND_RADIUS, sampleRingRoadPoint } from './world/terrain';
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
  const outdoorFog = new THREE.Fog(initialPreset.fogColor.getHex(), 36, 98);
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
  const interior = buildCottageInterior();
  scene.add(interior.root);
  const chapelInterior = buildChapelInterior();
  scene.add(chapelInterior.root);
  const rabbits: RabbitActor[] = createRabbitFamily(scene);
  const car = new CozyCar(
    village.parkingSpots.car.x,
    village.parkingSpots.car.z,
    village.parkingSpots.car.yaw
  );
  scene.add(car.root);
  const bike = new CozyBike(
    village.parkingSpots.bike.x,
    village.parkingSpots.bike.z,
    village.parkingSpots.bike.yaw
  );
  scene.add(bike.root);
  const bus = new CozyBus(
    village.parkingSpots.bus.x,
    village.parkingSpots.bus.z,
    village.parkingSpots.bus.yaw
  );
  scene.add(bus.root);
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
  const weddingCamera = new WeddingCameraProp(scene);
  const lampRepair = new LampRepairRoutine(
    rabbits.filter(
      (r) =>
        r.doll.config.id === 'heartie' ||
        r.doll.config.id === 'clover' ||
        r.doll.config.id === 'peachy'
    ),
    village
  );
  const stallEvent = new ChristmasStallEvent(rabbits, village.christmasStall, village.colliders);
  const catwalkEvent = new RedCarpetCatwalkEvent(rabbits, village.colliders);
  const mulledWineSpots = getChristmasStallDrinkSpots();

  let activeIndex = 0;

  // --- Controls ---
  const followCamera = new OrbitFollowCamera(camera, canvas);
  const playerController = new PlayerController();
  let mobileHonkQueued = false;

  function triggerPlayerShove(): void {
    const player = rabbits[activeIndex];
    if (
      dialogueBox.isOpen() ||
      isWeddingPhotoActive ||
      isIndoors ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      player.vehicleTransition
    )
      return;
    // Standing outside next to an occupied swing? Push the bunny on the swing instead of knocking them over!
    if (nearPushSwingIndex >= 0) {
      pushSwing(nearPushSwingIndex);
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
      triggerBunnyShove(player, target);
    }
  }

  const mobileControls = new MobileControls({
    onHopOrHonk: () => {
      if (dialogueBox.isOpen() || isPolaroidOpen() || isSettingsOpen()) return;
      if (isWeddingPhotoActive) {
        snapWeddingPhoto();
      } else if (isDriving || isBiking || playerBusRole === 'driver') {
        mobileHonkQueued = true;
      } else if (!isSleeping && playerBusRole === 'none') {
        playerController.queueHop();
      }
    },
    onToggleHelicopter: () => {
      if (
        !dialogueBox.isOpen() &&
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
        !isPolaroidOpen() &&
        !isSettingsOpen() &&
        !isWeddingPhotoActive &&
        !isIndoors &&
        !isDriving &&
        !isBiking &&
        playerBusRole === 'none' &&
        !isRoasting
      ) {
        playerController.triggerKungFu();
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
  const settingsActionPadLabelEl = document.getElementById('settings-action-pad-label') as HTMLElement;
  const actionPadResetBtn = document.getElementById('action-pad-reset-btn') as HTMLButtonElement;
  const actionPadVisibleBtn = document.getElementById('action-pad-visible-btn') as HTMLButtonElement;
  const actionPadSlotListEl = document.getElementById('action-pad-slot-list') as HTMLElement;
  const settingsActionPadHintEl = document.getElementById('settings-action-pad-hint') as HTMLElement;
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
  const bbqSwapBtn = document.getElementById('bbq-swap-btn') as HTMLButtonElement;
  const bbqStatusEl = document.getElementById('bbq-status') as HTMLElement;
  const mulledWinePromptEl = document.getElementById('mulled-wine-prompt') as HTMLElement;
  const mulledWineToggleBtn = document.getElementById('mulled-wine-toggle-btn') as HTMLButtonElement;
  const mulledWineInviteBtn = document.getElementById('mulled-wine-invite-btn') as HTMLButtonElement;
  const mulledWineStatusEl = document.getElementById('mulled-wine-status') as HTMLElement;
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
  const cottagePromptEl = document.getElementById('cottage-prompt') as HTMLElement;
  const cottageActionBtn = document.getElementById('cottage-action-btn') as HTMLButtonElement;
  const cottageStatusEl = document.getElementById('cottage-status') as HTMLElement;
  const talkPromptEl = document.getElementById('talk-prompt') as HTMLElement;
  const talkActionBtn = document.getElementById('talk-action-btn') as HTMLButtonElement;
  const talkSwitchBtn = document.getElementById('talk-switch-btn') as HTMLButtonElement;
  const photoPromptEl = document.getElementById('photo-prompt') as HTMLElement;
  const photoToggleBtn = document.getElementById('photo-toggle-btn') as HTMLButtonElement;
  const photoSnapBtn = document.getElementById('photo-snap-btn') as HTMLButtonElement;
  const photoInviteBtn = document.getElementById('photo-invite-btn') as HTMLButtonElement;
  const photoStatusEl = document.getElementById('photo-status') as HTMLElement;
  const cameraFlashEl = document.getElementById('camera-flash') as HTMLElement;
  const dizzyVignetteEl = document.getElementById('dizzy-vignette') as HTMLElement;
  const polaroidModalEl = document.getElementById('polaroid-modal') as HTMLElement;
  const polaroidImgEl = document.getElementById('polaroid-img') as HTMLImageElement;
  const polaroidCaptionEl = document.getElementById('polaroid-caption') as HTMLElement;
  const polaroidDownloadBtn = document.getElementById('polaroid-download-btn') as HTMLButtonElement;
  const polaroidCloseBtn = document.getElementById('polaroid-close-btn') as HTMLButtonElement;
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

  function closePolaroidModal(): void {
    polaroidModalEl.classList.add('hidden');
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
    if (lampRepair.isActiveFor(actor)) {
      lampRepair.cancel(actor);
    }
    if (stallEvent.isActiveFor(actor)) {
      stallEvent.releaseActor(actor);
    }
    if (catwalkEvent.isActiveFor(actor)) {
      catwalkEvent.releaseActor(actor);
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
      playerSlidePhase !== 'none' ||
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
    if (player && !isDriving && !isBiking && playerBusRole === 'none' && !isSleeping) {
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

  function snapWeddingPhoto(): void {
    if (!isWeddingPhotoActive || isPolaroidOpen()) return;
    weddingCamera.triggerFlash();

    // Screen flash effect
    cameraFlashEl.classList.add('active');
    if (flashClearTimeout !== null) {
      window.clearTimeout(flashClearTimeout);
    }
    flashClearTimeout = window.setTimeout(() => {
      cameraFlashEl.classList.remove('active');
    }, 80);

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
    renderer.render(scene, camera);
    try {
      lastPhotoDataUrl = canvas.toDataURL('image/png');
      polaroidImgEl.src = lastPhotoDataUrl;
      polaroidModalEl.classList.remove('hidden');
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
    a.download = 'rabbit-kingdom-wedding-photo.png';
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

  const dialogueBox = new DialogueBox({
    onNpcReact: (npc) => {
      if (npc.isGrounded) {
        npc.verticalVelocity = 3.8;
        npc.isGrounded = false;
      }
    },
    onLineShown: (speaker, text) => {
      logRabbitSpeech(speaker, text, 'dialogue');
    },
    onChoicePicked: (player, text) => {
      logRabbitSpeech(player, text, 'dialogue');
    },
    onClose: (npc, farewellCloud) => {
      npc.talkingToPlayer = false;
      playerController.clearQueuedActions();
      if (farewellCloud) {
        npc.dialogueCloud.showTemporaryLine(farewellCloud, 4.2);
      }
    },
  });

  function updateTalkHudText(): void {
    if (!nearTalkRabbit) return;
    const tr = t();
    const localizedName =
      tr.rabbitNames[nearTalkRabbit.doll.config.id] ?? nearTalkRabbit.doll.config.name;
    talkActionBtn.textContent = `${tr.talk.promptPrefix}${localizedName}${tr.talk.promptSuffix}`;
    talkSwitchBtn.textContent = `${tr.talk.switchPrefix}${localizedName}${tr.talk.switchSuffix}`;
  }

  function canPlayerStartTalk(): boolean {
    if (dialogueBox.isOpen() || isWeddingPhotoActive) return false;
    const player = rabbits[activeIndex];
    return !(
      isIndoors ||
      isDriving ||
      isBiking ||
      playerBusRole !== 'none' ||
      isRoasting ||
      isFishing ||
      playerSlidePhase !== 'none' ||
      playerSpinnerSeatIndex >= 0 ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0 ||
      playerSpinnerKnockedTimer > 0 ||
      player.vehicleTransition !== null
    );
  }

  function isRabbitAvailableForTalk(target: RabbitActor): boolean {
    const player = rabbits[activeIndex];
    return (
      target !== player &&
      !target.isNpcDriving &&
      !target.isNpcBiking &&
      !target.isOnBus &&
      target.vehicleTransition === null &&
      !target.inRingMatch &&
      target.knockedDownTimer <= 0
    );
  }

  function startTalkingTo(target: RabbitActor | null): void {
    if (!target || !canPlayerStartTalk() || !isRabbitAvailableForTalk(target)) return;
    const player = rabbits[activeIndex];

    if (lampRepair.isActiveFor(target)) {
      lampRepair.cancel(target);
    }
    if (stallEvent.isActiveFor(target)) {
      stallEvent.releaseActor(target);
    }
    if (catwalkEvent.isActiveFor(target)) {
      catwalkEvent.releaseActor(target);
    }
    cancelNpcBbq(target);
    cancelNpcPark(target);
    cancelNpcPond(target);
    target.laiseeTimer = 0;
    target.laiseeTargetPos = null;
    target.talkingToPlayer = true;
    player.velocity.set(0, 0, 0);
    playerController.clearQueuedActions();
    dialogueBox.start(player, target, activeTimeOfDay === 'night');
  }

  function startTalkingToNearest(): void {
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
  talkSwitchBtn.addEventListener('click', switchToNearestRabbit);

  let isIndoors = false;
  let currentIndoorKind: 'cottage' | 'chapel' = 'cottage';
  let currentCottageHasBed = false;
  let isSleeping = false;
  let nearDoor: CottageDoorSpot | null = null;
  let nearIndoorExit = false;
  let nearBed = false;
  let nearAngelStatue = false;
  let angelBlessingTimer = 0;
  let angelBlessingIndex = 0;
  let returnDoorPos = new THREE.Vector3(0, 0, 3);
  let returnDoorYaw = 0;

  function wakeUp(): void {
    if (!isSleeping) return;
    isSleeping = false;
    interior.setSleepingVisual(false);
    const actor = rabbits[activeIndex];
    actor.doll.root.position.copy(interior.bedSpot);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(true);
    updateCottageHudText();
  }

  function startSleeping(): void {
    if (!isIndoors || !currentCottageHasBed || isSleeping) return;
    isSleeping = true;
    interior.setSleepingVisual(true);
    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(interior.bedSleepPos);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.doll.setSelected(false);
    updateCottageHudText();
  }

  function enterCottage(door: CottageDoorSpot): void {
    if (isIndoors) return;
    exitWeddingPhoto();
    dialogueBox.close();
    exitCar(true);
    exitBike(true);
    exitBus(true);
    stopRoasting();
    stopFishing();
    isIndoors = true;
    currentIndoorKind = door.kind === 'chapel' ? 'chapel' : 'cottage';
    currentCottageHasBed = currentIndoorKind === 'cottage' && door.hasBed;
    isSleeping = false;
    nearAngelStatue = false;
    angelBlessingTimer = 0;
    returnDoorPos.copy(door.pos);
    returnDoorYaw = door.rotY;

    // Hide exterior world, vehicles, and other bunnies; show cozy interior!
    village.root.visible = false;
    car.root.visible = false;
    bike.root.visible = false;
    bus.root.visible = false;
    rabbits.forEach((r, idx) => {
      if (idx !== activeIndex) r.doll.root.visible = false;
    });
    const isChapel = currentIndoorKind === 'chapel';
    interior.root.visible = !isChapel;
    chapelInterior.root.visible = isChapel;
    if (!isChapel) {
      interior.setHasBed(door.hasBed);
      interior.setSleepingVisual(false);
    }
    scene.fog = null;
    scene.background = indoorBg;
    sunLight.intensity = 0.25;
    hemiLight.intensity = 0.35;

    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(isChapel ? chapelInterior.spawnPos : interior.spawnPos);
    actor.doll.root.rotation.set(0, Math.PI, 0);
    followCamera.yaw = isChapel ? 0 : 0.25;
    followCamera.pitch = isChapel ? 0.32 : 0.42;
    updateCottageHudText();
  }

  function exitCottage(): void {
    if (!isIndoors) return;
    wakeUp();
    isIndoors = false;
    currentIndoorKind = 'cottage';
    currentCottageHasBed = false;
    nearBed = false;
    nearAngelStatue = false;
    angelBlessingTimer = 0;
    nearIndoorExit = false;

    interior.root.visible = false;
    chapelInterior.root.visible = false;
    village.root.visible = true;
    car.root.visible = true;
    bike.root.visible = true;
    bus.root.visible = true;
    rabbits.forEach((r) => {
      r.doll.root.visible = true;
    });
    scene.fog = outdoorFog;
    scene.background = outdoorBg;
    sunLight.intensity = skyAtmosphere.state.sunLightIntensity;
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
      if (currentIndoorKind === 'chapel') {
        if (nearAngelStatue) {
          prayAtAngelStatue();
        } else if (nearIndoorExit) {
          exitCottage();
        }
      } else if (isSleeping) {
        wakeUp();
      } else if (nearBed) {
        startSleeping();
      } else if (nearIndoorExit) {
        exitCottage();
      }
    } else if (nearDoor) {
      enterCottage(nearDoor);
    }
  }

  function updateCottageHudText(): void {
    const tr = t();
    if (isIndoors) {
      if (currentIndoorKind === 'chapel') {
        if (nearAngelStatue) {
          cottageActionBtn.textContent = tr.cottage.prayAngelPrompt;
          cottageStatusEl.textContent = '';
        } else if (nearIndoorExit) {
          cottageActionBtn.textContent = tr.cottage.exitChapelPrompt;
          cottageStatusEl.textContent = '';
        }
      } else if (isSleeping) {
        cottageActionBtn.textContent = tr.cottage.wakePrompt;
        cottageStatusEl.textContent = tr.cottage.sleepingStatus;
      } else if (nearBed) {
        cottageActionBtn.textContent = tr.cottage.sleepPrompt;
        cottageStatusEl.textContent = '';
      } else if (nearIndoorExit) {
        cottageActionBtn.textContent = tr.cottage.exitPrompt;
        cottageStatusEl.textContent = '';
      }
    } else if (nearDoor) {
      cottageActionBtn.textContent =
        nearDoor.kind === 'chapel' ? tr.cottage.enterChapelPrompt : tr.cottage.enterPrompt;
      cottageStatusEl.textContent = '';
    }
  }

  cottageActionBtn.addEventListener('click', handleCottageAction);

  const BBQ_FOODS: BbqFoodId[] = ['marshmallow', 'sausage', 'corn', 'carrot', 'sweetPotato'];
  let bbqFoodIndex = 0;
  let isRoasting = false;
  let playerBbqSeatIndex = -1;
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
  let dizzyVignetteAngle = 0;
  let nearBbq = false;
  let roastElapsed = 0;
  let roastReadyShown = false;

  // Christmas stall mulled wine state
  let nearMulledWineStall = false;
  let playerMulledWineState: 'none' | 'waiting' | 'drinking' = 'none';
  let playerMulledWinePourTimer = 0;
  let mulledWineHudRefreshTimer = 0;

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
    return (
      !actor.staysAtHome &&
      !actor.photoPoseActive &&
      !actor.talkingToPlayer &&
      actor.interactionMode === 'none' &&
      !actor.inRingMatch &&
      actor.bbqState === 'none' &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isRepairingLamp &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      actor.vehicleTransition === null &&
      actor.knockedDownTimer <= 0
    );
  }

  function isHeartieFreeForValet(): boolean {
    if (!heartieActor) return false;
    if (rabbits[activeIndex] === heartieActor) return false;
    return (
      !heartieActor.staysAtHome &&
      !heartieActor.photoPoseActive &&
      !heartieActor.talkingToPlayer &&
      heartieActor.interactionMode === 'none' &&
      !heartieActor.inRingMatch &&
      heartieActor.bbqState === 'none' &&
      !heartieActor.isNpcDriving &&
      !heartieActor.isNpcBiking &&
      !heartieActor.isOnBus &&
      !heartieActor.isRepairingLamp &&
      !heartieActor.isInStallEvent &&
      heartieActor.vehicleTransition === null
    );
  }

  type ValetPhase = 'route' | 'lineup' | 'reverse';
  const valetPhaseByVehicle: Record<VehicleKind, ValetPhase> = {
    car: 'route',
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
    if (kind === 'bike') return bike.root;
    return bus.root;
  }

  const RABBIT_SEATED_BASE_Y = 0.52;

  function getSeatObject(kind: VehicleKind, role: 'driver' | 'passenger', seatIndex: number): THREE.Group {
    if (kind === 'car') return car.driverSeat;
    if (kind === 'bike') return bike.riderSeat;
    if (role === 'driver') return bus.driverSeat;
    return bus.passengerSeats[Math.max(0, Math.min(bus.passengerSeats.length - 1, seatIndex))];
  }

  function getSeatLocalOffsetY(actor: RabbitActor): number {
    return -RABBIT_SEATED_BASE_Y * (actor.doll.config.scale ?? 1);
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
    } else if (kind === 'car') {
      sideSign = -1;
      baseDist = 2.85;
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
      if (isDriving || npcDriver) return true;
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
    cancelNpcBbq(actor);
    cancelNpcPark(actor);
    cancelNpcPond(actor);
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
    getSeatWorldPositionForActor(vehicle, seatRole, seatIndex, actor, _tmpWorldPos);
    const vRoot = getVehicleRoot(vehicle);

    const isHeartieToBus = actor === heartieActor && vehicle === 'bus';
    actor.vehicleTransition = {
      phase: shouldWalk ? 'walkingTo' : 'boarding',
      vehicle,
      seatRole,
      seatIndex,
      progress: 0,
      duration: vehicle === 'bike' ? 0.42 : vehicle === 'car' ? 0.45 : 0.5,
      startPos: actor.doll.root.position.clone(),
      startYaw: actor.doll.root.rotation.y,
      endPos: _tmpWorldPos.clone(),
      endYaw: vRoot.rotation.y,
      walkAwayTarget: new THREE.Vector3(),
      hopHeight: vehicle === 'bike' ? 0.65 : vehicle === 'car' ? 0.85 : 1.05,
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

    const seatObj = getSeatObject(tr.vehicle, tr.seatRole, tr.seatIndex);
    seatObj.add(actor.doll.root);
    actor.doll.root.position.set(0, getSeatLocalOffsetY(actor), 0);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;

    if (tr.isPlayer) {
      actor.doll.setSelected(false);
      if (tr.vehicle === 'car') {
        isDriving = true;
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
      npcCarStallTarget = npcCarReckless && village.christmasStall.canSmash() && Math.random() < 0.35;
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
        npcBusStallTarget = npcBusReckless && village.christmasStall.canSmash() && Math.random() < 0.35;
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
    if (driver.vehicleTransition?.vehicle === 'car' && driver.vehicleTransition.phase === 'boarding') {
      driver.vehicleTransition = null;
      driver.doll.setSelected(true);
      updateCarHudText();
      return;
    }
    if (!isDriving) return;
    isDriving = false;
    honkBannerTimer = 0;
    startDismount(driver, 'car', 'driver', -1, true, instant);
    updateCarHudText();
  }

  function enterCar(): void {
    const driver = rabbits[activeIndex];
    if (isDriving || !nearCar || driver.vehicleTransition) return;
    if (npcDriver) {
      ejectNpcDriver();
    }
    stopRoasting();
    stopFishing();
    startBoarding(driver, 'car', 'driver', -1, true, true);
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
    carToggleBtn.textContent = isDriving ? tr.car.exitPrompt : tr.car.enterPrompt;
    if (!isDriving) {
      carStatusEl.textContent = '';
    } else if (honkBannerTimer > 0) {
      carStatusEl.textContent = tr.car.honkText;
    } else {
      carStatusEl.textContent = tr.car.drivingHint;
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
          !r.photoPoseActive &&
          !r.chapelDutyActive &&
          r !== npcBusDriver &&
          !r.isNpcDriving &&
          !r.isNpcBiking &&
          !r.isOnBus &&
          !r.vehicleTransition &&
          !r.inRingMatch &&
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
      if (r.staysAtHome || r.photoPoseActive || r.chapelDutyActive) continue;
      if (
        r.interactionMode !== 'none' ||
        r.inRingMatch ||
        r.bbqState !== 'none' ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isRepairingLamp ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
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

  function stopRoasting(): void {
    if (!isRoasting) return;
    isRoasting = false;
    playerBbqSeatIndex = -1;
    roastElapsed = 0;
    roastReadyShown = false;
    rabbits[activeIndex].doll.setRoastingFood(null);
    updateBbqHudText();
    updateMulledWineHudText();
    updatePondHudText();
    updateSpinnerHudText();
    updateSwingHudText();
    updateSeesawHudText();
    updateCarHudText();
    updateBikeHudText();
    updateBusHudText();
    updateCottageHudText();
    updateTalkHudText();
    updatePhotoHudText();
    dialogueBox.refreshLocale();
  }

  function toggleRoasting(): void {
    if (!nearBbq) return;
    if (isRoasting) {
      stopRoasting();
    stopFishing();
    } else {
      stopMulledWine();
      isRoasting = true;
      roastElapsed = 0;
      roastReadyShown = false;
      const actor = rabbits[activeIndex];
      const food = BBQ_FOODS[bbqFoodIndex];
      actor.doll.setRoastingFood(food);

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
  }

  function swapBbqFood(): void {
    bbqFoodIndex = (bbqFoodIndex + 1) % BBQ_FOODS.length;
    roastElapsed = 0;
    roastReadyShown = false;
    if (isRoasting) {
      rabbits[activeIndex].doll.setRoastingFood(BBQ_FOODS[bbqFoodIndex]);
    }
    updateBbqHudText();
    updateMulledWineHudText();
    updatePondHudText();
    updateSpinnerHudText();
    updateSwingHudText();
    updateSeesawHudText();
    updateCarHudText();
    updateBikeHudText();
    updateBusHudText();
    updateCottageHudText();
    updateTalkHudText();
    updatePhotoHudText();
    dialogueBox.refreshLocale();
  }

  function updateBbqHudText(): void {
    const tr = t();
    const food = BBQ_FOODS[bbqFoodIndex];
    const foodLabel = tr.bbq.foods[food];
    bbqToggleBtn.textContent = isRoasting ? tr.bbq.promptStop : tr.bbq.promptStart;
    bbqSwapBtn.textContent = `${tr.bbq.swapFood}: ${foodLabel}`;
    if (!isRoasting) {
      bbqStatusEl.textContent = '';
    } else if (roastReadyShown) {
      bbqStatusEl.textContent = `${tr.bbq.readyPrefix}${foodLabel} 😋`;
    } else {
      bbqStatusEl.textContent = `${tr.bbq.roastingStatus}${foodLabel}`;
    }
  }

  bbqToggleBtn.addEventListener('click', toggleRoasting);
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
        r.photoPoseActive ||
        r.inRingMatch ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isRepairingLamp ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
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
    cancelNpcMulledWine(best);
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
    village.spawnPondRipple(
      actor.doll.root.position.x + Math.sin(yaw) * 1.9,
      actor.doll.root.position.z + Math.cos(yaw) * 1.9,
      0xfff3c4,
      2.5
    );
    showPlayerPondBubble(`${tr.pond.statusCaughtPrefix}${fish.label} ✨`, 3.0);
    inventory.addItem(actor.doll.config.id, 'food_fish_pond', 1);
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
          village.spawnPondRipple(
            actor.doll.root.position.x + Math.sin(yaw) * 1.9,
            actor.doll.root.position.z + Math.cos(yaw) * 1.9,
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
          !r.photoPoseActive &&
          !r.chapelDutyActive &&
          r !== npcBusDriver &&
          !r.isNpcDriving &&
          !r.isNpcBiking &&
          !r.isOnBus &&
          !r.isRepairingLamp &&
          !r.isInStallEvent &&
          !r.isInCatwalkEvent &&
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
    seat.seatAnchor.getWorldPosition(swingTmpPos);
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
    actor.doll.root.position.set(seesawTmpPos.x, seesawTmpPos.y + bounce.y, seesawTmpPos.z);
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
      !actor.isRepairingLamp &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      actor.vehicleTransition === null &&
      !actor.inRingMatch &&
      actor.knockedDownTimer <= 0 &&
      actor.interactionMode === 'none' &&
      actor.bbqState === 'none' &&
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
      !actor.isInStallEvent &&
        !actor.isInCatwalkEvent &&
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
    if (isIndoors) {
      exitCottage();
    }
    const prevActor = rabbits[activeIndex];
    if (prevActor.vehicleTransition) {
      prevActor.vehicleTransition = null;
    }
    // Detach the previous rabbit even when taking over an NPC vehicle below.
    exitCar(true);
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
    playerSpinnerKnockedTimer = 0;
    playerSpinnerCloudTimer = 0;
    playerSlidePhase = 'none';
    // If the user switches to the bunny currently NPC-driving, seamlessly take over!
    const targetActor = rabbits[index];
    if (lampRepair.isActiveFor(targetActor)) {
      lampRepair.cancel(targetActor);
    }
    if (stallEvent.isActiveFor(targetActor)) {
      stallEvent.releaseActor(targetActor);
    }
    if (catwalkEvent.isActiveFor(targetActor)) {
      catwalkEvent.releaseActor(targetActor);
    }
    if (targetActor.vehicleTransition) {
      targetActor.vehicleTransition = null;
    }
    if (npcDriver && npcDriver === targetActor) {
      npcDriver = null;
      targetActor.isNpcDriving = false;
      isDriving = true;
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
    activeIndex = index;
    rabbits.forEach((actor, idx) => {
      actor.doll.setSelected(
        idx === activeIndex && playerSwingSeatIndex < 0 && playerSeesawSeatIndex < 0
      );
    });
    pillButtons.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === activeIndex);
    });
    if (isLockBackMode && !isWeddingPhotoActive) {
      followCamera.followBackYaw(getActiveFacingYaw(), 0, true);
    }
    updateInventoryHud();
    backpackModal.refresh();
  }

  rabbits.forEach((actor, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rabbit-pill';
    const keyLabel = idx < 9 ? String(idx + 1) : idx === 9 ? '0' : '';
    btn.innerHTML = `
      <span class="rabbit-swatch" style="background:${actor.doll.config.furColor}; --shirt-color:${actor.doll.config.shirtColor}"></span>
      <span class="rabbit-name">${actor.doll.config.name}</span>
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
    if (isDriving) return car.root.rotation.y;
    if (isBiking) return bike.root.rotation.y;
    if (playerBusRole === 'driver') return bus.root.rotation.y;
    if (playerSwingSeatIndex >= 0) return village.swingSet.seats[playerSwingSeatIndex].yaw;
    if (playerSeesawSeatIndex >= 0) return village.seesaw.seats[playerSeesawSeatIndex].yaw;
    return rabbits[activeIndex].doll.root.rotation.y;
  }

  function updateLockBackHud(): void {
    const tr = t();
    ctrlMoveEl.textContent = isLockBackMode ? tr.controls.moveBackLock : tr.controls.move;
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
        nearbyRabbit: near
          ? {
              id: near.doll.config.id,
              name: tr.rabbitNames[near.doll.config.id] ?? near.doll.config.name,
            }
          : null,
      };
    },
    onUseConsumable: (rabbitId, itemId) => {
      const used = inventory.useConsumable(rabbitId, itemId);
      if (!used) return;
      const actor = rabbits.find((r) => r.doll.config.id === rabbitId);
      if (actor) {
        if (actor.isGrounded) {
          actor.verticalVelocity = 3.2;
          actor.isGrounded = false;
        }
        const locale = getLocale();
        const line = used.useLine?.[locale] ?? `${used.icon} ${getItemName(itemId, locale)} ✨`;
        actor.dialogueCloud.showTemporaryLine(line, 3.6);
      }
    },
    onGiftItem: (fromRabbitId, toRabbitId, itemId, fromSlot?: EquipmentSlot) => {
      if (!inventory.giftItem(fromRabbitId, toRabbitId, itemId, fromSlot)) return;
      const fromActor = rabbits.find((r) => r.doll.config.id === fromRabbitId);
      const toActor = rabbits.find((r) => r.doll.config.id === toRabbitId);
      const locale = getLocale();
      const tr = t().inventory;
      const def = getItemDef(itemId);
      if (fromActor) {
        fromActor.dialogueCloud.showTemporaryLine(
          `${tr.giftedBubble} (${getItemName(itemId, locale)})`,
          3.4
        );
      }
      if (toActor) {
        if (toActor.isGrounded) {
          toActor.verticalVelocity = 3.5;
          toActor.isGrounded = false;
        }
        const reaction =
          def?.giftReaction?.[locale] ??
          tr.receivedGiftLines[Math.floor(Math.random() * tr.receivedGiftLines.length)];
        toActor.dialogueCloud.showTemporaryLine(reaction, 4.0);
      }
    },
    onOpenChange: () => {
      updateInventoryHud();
    },
  });

  inventory.onChange((rabbitId) => {
    const actor = rabbits.find((r) => r.doll.config.id === rabbitId);
    if (actor) {
      actor.doll.applyEquipment(inventory.getEquipped(rabbitId));
    }
    updateInventoryHud();
  });

  backpackBtn.addEventListener('click', () => {
    if (isSettingsOpen()) closeSettingsModal();
    backpackModal.toggleTab('backpack');
  });

  equipmentBtn.addEventListener('click', () => {
    if (isSettingsOpen()) closeSettingsModal();
    backpackModal.toggleTab('equipment');
  });

  function updateSettingsHud(): void {
    const tr = t();
    settingsBtnLabelEl.textContent = tr.settings.btnLabel;
    settingsBtn.setAttribute('aria-label', tr.settings.btnLabel);
    settingsBtn.title = tr.settings.btnLabel;
    settingsTitleEl.textContent = tr.settings.title;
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

    settingsActionPadLabelEl.textContent = tr.settings.actionPadLabel;
    actionPadResetBtn.textContent = tr.settings.actionPadReset;
    actionPadVisibleBtn.textContent = actionPadVisible
      ? tr.settings.actionPadShowOn
      : tr.settings.actionPadShowOff;
    actionPadVisibleBtn.classList.toggle('active', actionPadVisible);
    actionPadVisibleBtn.setAttribute('aria-pressed', String(actionPadVisible));
    actionPadSlotListEl.classList.toggle('is-dimmed', !actionPadVisible);
    settingsActionPadHintEl.textContent = tr.settings.actionPadHint;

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
    sunLight.castShadow = cfg.shadowsEnabled;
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

  function openSettingsModal(): void {
    settingsModalEl.classList.remove('hidden');
    updateSettingsHud();
  }

  function closeSettingsModal(): void {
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
    updateCarHudText();
    updateBikeHudText();
    updateBusHudText();
    updateCottageHudText();
    updateTalkHudText();
    updatePhotoHudText();
    updateSettingsHud();
    updateInventoryHud();
    backpackModal.refresh();
    dialogueBox.refreshLocale();
    dialogueLog.refreshLocale();
  }

  langZhBtn.addEventListener('click', () => applyLocale('zh-TW'));
  langEnBtn.addEventListener('click', () => applyLocale('en'));

  applyLocale(getLocale());
  selectRabbit(0);

  playerController.setInputGate(
    () =>
      !dialogueBox.isOpen() &&
      !isPolaroidOpen() &&
      !isSettingsOpen() &&
      !isWeddingPhotoActive &&
      !isSleeping &&
      !isDriving &&
      !isBiking &&
      playerBusRole === 'none' &&
      !isRoasting &&
      !isFishing &&
      playerSlidePhase === 'none' &&
      playerSpinnerSeatIndex === -1 &&
      playerSwingSeatIndex === -1 &&
      playerSeesawSeatIndex === -1 &&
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
    } else if (e.code === 'KeyQ' && !e.repeat) {
      switchToNearestRabbit();
    } else if (e.code === 'KeyE' && !e.repeat) {
      if (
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
      } else if (playerSpinnerSeatIndex >= 0 || nearSpinner) {
        toggleSpinner();
      } else if (playerSwingSeatIndex >= 0 || nearSitSwingIndex >= 0 || nearPushSwingIndex >= 0) {
        toggleSwing();
      } else if (playerSeesawSeatIndex >= 0 || nearSitSeesawIndex >= 0) {
        toggleSeesaw();
      } else if (nearWeddingPhoto) {
        enterWeddingPhoto();
      } else if (nearTalkRabbit) {
        startTalkingToNearest();
      }
    } else if (e.code === 'KeyG' && !e.repeat) {
      if (playerBusRole !== 'none') {
        boardNearbyBunniesOntoBus(4);
      } else if (playerSpinnerSeatIndex >= 0 || nearSpinner) {
        inviteBunnyToSpinner();
      } else if (playerSwingSeatIndex >= 0 || nearSitSwingIndex >= 0 || nearPushSwingIndex >= 0) {
        inviteBunnyToSwing();
      } else if (playerSeesawSeatIndex >= 0 || nearSitSeesawIndex >= 0) {
        inviteBunnyToSeesaw();
      } else if (nearMulledWineStall || playerMulledWineState !== 'none') {
        inviteBunnyToMulledWine();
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
      }
    } else if (e.code === 'Space' && !e.repeat && playerSeesawSeatIndex >= 0) {
      e.preventDefault();
      pumpSeesaw();
    } else if (e.code === 'KeyP' && !e.repeat) {
      triggerPlayerShove();
    } else if (e.code === 'Escape' && !e.repeat && isFishing) {
      stopFishing();
    } else if (e.code === 'KeyH' && !e.repeat) {
      toggleFishing();
    } else if (e.code === 'KeyB' && !e.repeat) {
      triggerFeedDuck();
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
    const hits = raycaster.intersectObjects(rabbitRoots, true);
    if (hits.length === 0) return -1;
    const hitId = hits[0].object.userData.rabbitId as string | undefined;
    if (!hitId) return -1;
    return rabbits.findIndex((r) => r.doll.config.id === hitId);
  }

  canvas.addEventListener('click', (e) => {
    if (dialogueBox.isOpen() || isWeddingPhotoActive || isPolaroidOpen() || isSettingsOpen()) return;
    if (!followCamera.wasClick()) return;
    const picked = pickRabbitAtEvent(e);
    if (picked !== -1 && picked !== activeIndex) {
      startTalkingTo(rabbits[picked]);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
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

    // Smoothly blend sky, lighting, clouds, cottage windows & street lamps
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
    const isNight = activeTimeOfDay === 'night';

    // Advance post-dismount collision immunity timers & sync night-time gear for all bunnies
    for (const r of rabbits) {
      if (r.vehicleSafeTimer > 0) {
        r.vehicleSafeTimer = Math.max(0, r.vehicleSafeTimer - dt);
      }
      r.doll.setNightMode(isNight);
    }

    // Feed touch / virtual joystick inputs into player controller & vehicles
    const controlMode = isIndoors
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
      isWeddingPhotoActive ||
      isSleeping ||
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
      // Cozy indoor bedroom loop
      bbqPromptEl.classList.add('hidden');
      mulledWinePromptEl.classList.add('hidden');
      pondPromptEl.classList.add('hidden');
      spinnerPromptEl.classList.add('hidden');
      swingPromptEl.classList.add('hidden');
      seesawPromptEl.classList.add('hidden');
      followCamera.dizzyAmount = 0;
      dizzyVignetteEl.style.opacity = '0';
      carPromptEl.classList.add('hidden');
      bikePromptEl.classList.add('hidden');
      busPromptEl.classList.add('hidden');
      talkPromptEl.classList.add('hidden');
      photoPromptEl.classList.add('hidden');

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
      } else {
        playerController.update(
          activeActor,
          followCamera.yaw,
          dt,
          elapsed,
          [],
          false,
          { halfW: interior.roomHalfW, halfD: interior.roomHalfD }
        );
      }

      const p = activeActor.doll.root.position;
      if (currentIndoorKind === 'chapel') {
        const prevNearStatue = nearAngelStatue;
        const prevNearExit = nearIndoorExit;
        nearBed = false;
        nearAngelStatue = p.distanceTo(chapelInterior.statueSpot) < 2.65;
        nearIndoorExit = !nearAngelStatue && p.distanceTo(chapelInterior.doorPos) < 2.25;
        if (prevNearStatue !== nearAngelStatue || prevNearExit !== nearIndoorExit) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle('hidden', !(nearAngelStatue || nearIndoorExit));

        if (angelBlessingTimer > 0) {
          angelBlessingTimer = Math.max(0, angelBlessingTimer - dt);
        }
        activeActor.dialogueCloud.update(dt, elapsed, angelBlessingTimer <= 0, 0, false, false);
        chapelInterior.update(dt, elapsed);
      } else {
        const prevNearBed = nearBed;
        const prevNearExit = nearIndoorExit;
        nearAngelStatue = false;
        nearBed = currentCottageHasBed && !isSleeping && p.distanceTo(interior.bedSpot) < 2.25;
        nearIndoorExit = !isSleeping && !nearBed && p.distanceTo(interior.doorPos) < 2.1;
        if (prevNearBed !== nearBed || prevNearExit !== nearIndoorExit) {
          updateCottageHudText();
        }
        cottagePromptEl.classList.toggle('hidden', !(isSleeping || nearBed || nearIndoorExit));

        interior.update(dt, elapsed, isSleeping);
      }
      if (isLockBackMode) {
        followCamera.followBackYaw(activeActor.doll.root.rotation.y, dt);
      }
      followCamera.update(p, dt, true);
      renderer.render(scene, camera);
      return;
    }

    // Moving cars & bus can snap roadside and village lampposts before collision pushback
    const checkVehicleLampHits = (
      vPos: THREE.Vector3,
      vYaw: number,
      vSpeed: number,
      vRadius: number,
      onHit: () => void
    ): void => {
      const absSpeed = Math.abs(vSpeed);
      if (absSpeed < 1.8) return;
      const fwdX = Math.sin(vYaw);
      const fwdZ = Math.cos(vYaw);
      const predX = vPos.x + fwdX * vSpeed * dt;
      const predZ = vPos.z + fwdZ * vSpeed * dt;
      const hitPad = 0.24;
      for (const lamp of village.lampPosts) {
        if (lamp.state !== 'intact') continue;
        if (Math.abs(vPos.y - lamp.y) > 2.2) continue;
        const dx = lamp.x - predX;
        const dz = lamp.z - predZ;
        const minDist = vRadius + lamp.radius + hitPad;
        if (dx * dx + dz * dz < minDist * minDist) {
          const dirSign = vSpeed >= 0 ? 1 : -1;
          const hitDirX = dx * 0.45 + fwdX * dirSign * 0.85;
          const hitDirZ = dz * 0.45 + fwdZ * dirSign * 0.85;
          if (village.breakLampPost(lamp.id, hitDirX, hitDirZ, absSpeed)) {
            onHit();
          }
        }
      }
    };
    checkVehicleLampHits(car.root.position, car.root.rotation.y, car.speed, 1.35, () => {
      car.speed *= 0.72;
    });
    checkVehicleLampHits(bus.root.position, bus.root.rotation.y, bus.speed, 1.75, () => {
      bus.speed *= 0.86;
    });

    // Moving cars & bus can smash 聖誕兔's Christmas stall before collision pushback!
    const checkVehicleStallHit = (
      vPos: THREE.Vector3,
      vYaw: number,
      vSpeed: number,
      vRadius: number,
      onHit: () => void
    ): void => {
      const stall = village.christmasStall;
      if (!stall.canSmash()) return;
      const absSpeed = Math.abs(vSpeed);
      if (absSpeed < 2.2) return;
      if (Math.abs(vPos.y - stall.y) > 2.4) return;
      const fwdX = Math.sin(vYaw);
      const fwdZ = Math.cos(vYaw);
      const predX = vPos.x + fwdX * vSpeed * dt;
      const predZ = vPos.z + fwdZ * vSpeed * dt;
      const rx = predX - stall.x;
      const rz = predZ - stall.z;
      const cosR = Math.cos(stall.rotY);
      const sinR = Math.sin(stall.rotY);
      const lx = rx * cosR - rz * sinR;
      const lz = rx * sinR + rz * cosR;
      if (Math.abs(lx) <= CHRISTMAS_STALL.halfWidth + vRadius && Math.abs(lz) <= CHRISTMAS_STALL.halfDepth + vRadius) {
        const dirSign = vSpeed >= 0 ? 1 : -1;
        if (stall.smash(fwdX * dirSign, fwdZ * dirSign, absSpeed)) {
          onHit();
          npcCarStallTarget = false;
          npcBusStallTarget = false;
          stallEvent.trigger(rabbits[activeIndex], (actor) => lampRepair.cancel(actor));
        }
      }
    };
    checkVehicleStallHit(car.root.position, car.root.rotation.y, car.speed, 1.35, () => {
      car.speed *= 0.55;
    });
    checkVehicleStallHit(bus.root.position, bus.root.rotation.y, bus.speed, 1.75, () => {
      bus.speed *= 0.72;
    });

    // Autonomous NPC car driving when player isn't driving
    if (!isDriving) {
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
              if (r.staysAtHome || r.photoPoseActive || r.chapelDutyActive || r.talkingToPlayer) continue;
              if (
                r.interactionMode !== 'none' ||
                r.inRingMatch ||
                r.bbqState !== 'none' ||
                r.isNpcBiking ||
                r.isOnBus ||
                r.isRepairingLamp ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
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
              if (r.staysAtHome || r.photoPoseActive || r.chapelDutyActive || r.talkingToPlayer) continue;
              if (
                r.interactionMode !== 'none' ||
                r.inRingMatch ||
                r.bbqState !== 'none' ||
                r.isNpcDriving ||
                r.isOnBus ||
                r.isRepairingLamp ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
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
              if (r.staysAtHome || r.photoPoseActive || r.chapelDutyActive || r.talkingToPlayer) continue;
              if (
                r.interactionMode !== 'none' ||
                r.inRingMatch ||
                r.bbqState !== 'none' ||
                r.isNpcDriving ||
                r.isNpcBiking ||
                r.isOnBus ||
                r.isRepairingLamp ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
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
        },
        vehicleTouchInput,
        isLockBackMode
      );
    }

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

    if (activeActor.vehicleTransition) {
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
    } else if (isTalking) {
      const talkingNpc = dialogueBox.getNpc();
      activeActor.velocity.set(0, 0, 0);
      if (talkingNpc) {
        const dx = talkingNpc.doll.root.position.x - activeActor.doll.root.position.x;
        const dz = talkingNpc.doll.root.position.z - activeActor.doll.root.position.z;
        if (Math.hypot(dx, dz) > 0.05) {
          const targetYaw = Math.atan2(dx, dz);
          const diff = Math.atan2(
            Math.sin(targetYaw - activeActor.doll.root.rotation.y),
            Math.cos(targetYaw - activeActor.doll.root.rotation.y)
          );
          activeActor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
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
    } else if (isDriving) {
      activeActor.doll.updateAnimation({
        dt,
        elapsed,
        speed: Math.abs(car.speed),
        maxSpeed: 13.5,
        verticalVelocity: car.verticalVelocity,
        isGrounded: car.isGrounded,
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
          village.spawnPondRipple(
            spot.x + Math.sin(pondYaw) * 1.9,
            spot.z + Math.cos(pondYaw) * 1.9,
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
      activeActor.doll.root.position.lerp(seat, 1 - Math.exp(-12 * dt));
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
        playerSwingPushTimer > 0,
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
        ? car.root.position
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
      playerSpinnerSeatIndex >= 0 ||
      playerSwingSeatIndex >= 0 ||
      playerSeesawSeatIndex >= 0;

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

    // Car proximity prompt
    const distToCar = Math.hypot(
      activePos.x - car.root.position.x,
      activePos.z - car.root.position.z
    );
    nearCar =
      !isWeddingPhotoActive &&
      !isTalking &&
      !isDriving &&
      !isBiking &&
      !onBusAsPlayer &&
      !onPlaygroundRide &&
      !playerBusyTransition &&
      !nearBus &&
      distToCar < 3.8;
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
    photoPromptEl.classList.toggle('hidden', isTalking || !(isWeddingPhotoActive || nearWeddingPhoto));

    // Nearby rabbit conversation & switch prompt (shown when on foot, even alongside an E-key prompt)
    let closestTalkTarget: RabbitActor | null = null;
    if (canPlayerStartTalk()) {
      let bestDist = 3.35;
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
    }
    if (closestTalkTarget !== nearTalkRabbit) {
      nearTalkRabbit = closestTalkTarget;
      updateTalkHudText();
    }
    talkPromptEl.classList.toggle('hidden', !nearTalkRabbit || isWeddingPhotoActive);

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

        roastElapsed += dt;
        if (roastElapsed >= 2.6 && !roastReadyShown) {
          roastReadyShown = true;
          const food = BBQ_FOODS[bbqFoodIndex];
          const bbqItemId = BBQ_FOOD_TO_ITEM_ID[food];
          inventory.addItem(activeActor.doll.config.id, bbqItemId, 1);
          activeActor.dialogueCloud.showTemporaryLine(
            `${t().inventory.obtainedPrefix}${getItemName(bbqItemId, getLocale())} 🔥`,
            3.4
          );
          updateBbqHudText();
          updateMulledWineHudText();
          updatePondHudText();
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
      !village.christmasStall.isBroken()
    );

    for (let i = 0; i < rabbits.length; i++) {
      const isPlayer = i === activeIndex;
      const actor = rabbits[i];
      if (!isPlayer) {
        if (actor.vehicleTransition) {
          updateVehicleTransition(actor, dt, elapsed);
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
        } else if (lampRepair.isActiveFor(actor)) {
          lampRepair.updateActor(actor, dt, elapsed);
        } else if (stallEvent.isActiveFor(actor)) {
          stallEvent.updateActor(actor, dt, elapsed);
        } else if (catwalkEvent.isActiveFor(actor)) {
          catwalkEvent.updateActor(actor, dt, elapsed);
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
            }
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
      const distToPlayer = isPlayer ? 0 : actorWorldPos.distanceTo(activePos);
      // Keep dialogue cloud visible for player during Thor Shawl chant, wedding photo, or spinner dizziness!
      const hideCloud =
        (isPlayer &&
          !thorScarf.isActiveFor(actor) &&
          !actor.photoPoseActive &&
          playerSpinnerCloudTimer <= 0 &&
          playerPondCloudTimer <= 0) ||
        actor.talkingToPlayer ||
        isPolaroidOpen();
      actor.dialogueCloud.update(
        dt,
        elapsed,
        hideCloud,
        distToPlayer,
        actor.photoPoseActive,
        isNight
      );
    }

    thorScarf.update(dt, elapsed);
    stallEvent.update(dt, activeActor, (actor) => lampRepair.cancel(actor));
    catwalkEvent.update(dt, activeActor, isWeddingPhotoActive, (actor) => lampRepair.cancel(actor));
    lampRepair.updateSchedule(dt, isActorFreeForLampRepair);

    // Soft plushie-to-plushie collision so bunnies don't clip through each other
    resolveRabbitCollisions(
      rabbits,
      activeIndex,
      isDriving || isBiking || onBusAsPlayer,
      isRoasting || isFishing || playerSpinnerSeatIndex >= 0 || playerSwingSeatIndex >= 0 || playerSeesawSeatIndex >= 0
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
        rider: isDriving ? activeActor : npcDriver,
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
        const onAnyVehicle =
          actor.isNpcDriving ||
          actor.isNpcBiking ||
          actor.isOnBus ||
          actor.vehicleTransition?.phase === 'boarding' ||
          actor.vehicleTransition?.phase === 'dismounting' ||
          (isPlayer && (isDriving || isBiking || onBusAsPlayer));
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

    village.update(dt, elapsed, focusPos);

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
        const isKnocked = isPlayer ? playerSpinnerKnockedTimer > 0 : actor.knockedDownTimer > 0;
        actor.dizzy = Math.max(0, actor.dizzy - dt * (isKnocked ? 0.24 : 0.65));
        if (actor.dizzy === 0) actor.dizzyLineStage = 0;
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

    // Keep camera stable (no high-speed yaw spinning!) while riding or knocked down from the spinner
    if (isLockBackMode && !isWeddingPhotoActive && playerSpinnerSeatIndex === -1 && playerSpinnerKnockedTimer <= 0) {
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
    followCamera.update(cameraTargetPos, dt);

    renderer.render(scene, camera);

    // Record any rabbit speech clouds that are visibly on-screen in this frame
    for (let i = 0; i < rabbits.length; i++) {
      const actor = rabbits[i];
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
        }
      }
    }
  }

  animate();
}

init();
