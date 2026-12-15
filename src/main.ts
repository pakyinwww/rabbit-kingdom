import './style.css';
import * as THREE from 'three';
import { buildCottageVillage, type CottageDoorSpot } from './world/CottageVillage';
import { buildCottageInterior } from './world/CottageInterior';
import {
  cancelNpcBbq,
  createRabbitFamily,
  resolveRabbitCollisions,
  setOnBluebellHit,
  triggerBunnyShove,
  updateAutonomousRabbit,
  updateRabbitInteractions,
  type RabbitActor,
} from './entities/rabbitFamily';
import { ThorScarfEvent } from './entities/ThorScarfEvent';
import { OrbitFollowCamera } from './controls/OrbitFollowCamera';
import { PlayerController } from './controls/PlayerController';
import { MobileControls } from './controls/MobileControls';
import { CozyCar } from './entities/CozyCar';
import { CozyBike } from './entities/CozyBike';
import { CozyBus } from './entities/CozyBus';
import { getTerrainHeight } from './world/terrain';
import { getLocale, setLocale, t, type BbqFoodId, type Locale } from './i18n/translations';

function createSkyDome(scene: THREE.Scene): void {
  const skyGeo = new THREE.SphereGeometry(140, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#8bc6f2') },
      horizonColor: { value: new THREE.Color('#eef7fc') },
      sunGlowColor: { value: new THREE.Color('#fff1d2') },
      sunDir: { value: new THREE.Vector3(0.5, 0.55, 0.45).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 sunGlowColor;
      uniform vec3 sunDir;
      varying vec3 vWorldPosition;
      void main() {
        vec3 dir = normalize(vWorldPosition);
        float h = clamp(dir.y * 1.15 + 0.08, 0.0, 1.0);
        vec3 col = mix(horizonColor, topColor, pow(h, 0.68));
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += sunGlowColor * pow(sunAmt, 14.0) * 0.38;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));
}

function init(): void {
  const canvas = document.getElementById('scene-canvas') as HTMLCanvasElement;
  const switcherEl = document.getElementById('rabbit-switcher') as HTMLElement;

  const isMobileDevice =
    window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 820;

  // --- Renderer ---
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobileDevice || window.devicePixelRatio < 2,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobileDevice ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  // --- Scene & Atmospheric Pastel Fog ---
  const scene = new THREE.Scene();
  const outdoorBg = new THREE.Color('#d7edf9');
  const indoorBg = new THREE.Color('#2d2536');
  const outdoorFog = new THREE.Fog('#e6f3fa', 36, 98);
  scene.background = outdoorBg;
  scene.fog = outdoorFog;
  createSkyDome(scene);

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
  sunLight.castShadow = true;
  const shadowSize = isMobileDevice ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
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
  const interior = buildCottageInterior();
  scene.add(interior.root);
  const rabbits: RabbitActor[] = createRabbitFamily(scene);
  const car = new CozyCar(5.4, 4.0, -0.55);
  scene.add(car.root);
  const bike = new CozyBike(-4.8, 4.2, 0.85);
  scene.add(bike.root);
  const bus = new CozyBus(-3.6, -7.2, 0.35);
  scene.add(bus.root);
  const thorScarf = new ThorScarfEvent(scene);
  setOnBluebellHit((actor) => thorScarf.trigger(actor));

  let activeIndex = 0;

  // --- Controls ---
  const followCamera = new OrbitFollowCamera(camera, canvas);
  const playerController = new PlayerController();
  let mobileHonkQueued = false;

  function triggerPlayerShove(): void {
    if (isIndoors || isDriving || isBiking || isDrivingBus) return;
    const player = rabbits[activeIndex];
    let target: RabbitActor | null = null;
    let bestDist = 2.8;
    for (let i = 0; i < rabbits.length; i++) {
      if (i === activeIndex) continue;
      const r = rabbits[i];
      if (r.staysAtHome || r.isNpcDriving || r.isNpcBiking || r.isOnBus || r.knockedDownTimer > 0) continue;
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
      if (isDriving || isBiking || isDrivingBus) {
        mobileHonkQueued = true;
      } else if (!isSleeping) {
        playerController.queueHop();
      }
    },
    onToggleHelicopter: () => {
      if (!isIndoors && !isDriving && !isBiking && !isDrivingBus) {
        playerController.toggleHelicopter();
      }
    },
    onKungFu: () => {
      if (!isIndoors && !isDriving && !isBiking && !isDrivingBus && !isRoasting) {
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
  const ctrlOrbitEl = document.getElementById('ctrl-orbit') as HTMLElement;
  const ctrlZoomEl = document.getElementById('ctrl-zoom') as HTMLElement;
  const ctrlClickKeyEl = document.getElementById('ctrl-click-key') as HTMLElement;
  const ctrlSwitchEl = document.getElementById('ctrl-switch') as HTMLElement;
  const langZhBtn = document.getElementById('lang-zh') as HTMLButtonElement;
  const langEnBtn = document.getElementById('lang-en') as HTMLButtonElement;
  const bbqPromptEl = document.getElementById('bbq-prompt') as HTMLElement;
  const bbqToggleBtn = document.getElementById('bbq-toggle-btn') as HTMLButtonElement;
  const bbqSwapBtn = document.getElementById('bbq-swap-btn') as HTMLButtonElement;
  const bbqStatusEl = document.getElementById('bbq-status') as HTMLElement;
  const carPromptEl = document.getElementById('car-prompt') as HTMLElement;
  const carToggleBtn = document.getElementById('car-toggle-btn') as HTMLButtonElement;
  const carStatusEl = document.getElementById('car-status') as HTMLElement;
  const bikePromptEl = document.getElementById('bike-prompt') as HTMLElement;
  const bikeToggleBtn = document.getElementById('bike-toggle-btn') as HTMLButtonElement;
  const bikeStatusEl = document.getElementById('bike-status') as HTMLElement;
  const busPromptEl = document.getElementById('bus-prompt') as HTMLElement;
  const busToggleBtn = document.getElementById('bus-toggle-btn') as HTMLButtonElement;
  const busBoardBtn = document.getElementById('bus-board-btn') as HTMLButtonElement;
  const busStatusEl = document.getElementById('bus-status') as HTMLElement;
  const cottagePromptEl = document.getElementById('cottage-prompt') as HTMLElement;
  const cottageActionBtn = document.getElementById('cottage-action-btn') as HTMLButtonElement;
  const cottageStatusEl = document.getElementById('cottage-status') as HTMLElement;

  let isIndoors = false;
  let isSleeping = false;
  let nearDoor: CottageDoorSpot | null = null;
  let nearIndoorExit = false;
  let nearBed = false;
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
    if (!isIndoors || isSleeping) return;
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
    exitCar();
    exitBike();
    exitBus();
    stopRoasting();
    isIndoors = true;
    isSleeping = false;
    returnDoorPos.copy(door.pos);
    returnDoorYaw = door.rotY;

    // Hide exterior world, vehicles, and other bunnies; show cozy bedroom!
    village.root.visible = false;
    car.root.visible = false;
    bike.root.visible = false;
    bus.root.visible = false;
    rabbits.forEach((r, idx) => {
      if (idx !== activeIndex) r.doll.root.visible = false;
    });
    interior.root.visible = true;
    interior.setSleepingVisual(false);
    scene.fog = null;
    scene.background = indoorBg;
    sunLight.intensity = 0.25;
    hemiLight.intensity = 0.35;

    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(interior.spawnPos);
    actor.doll.root.rotation.set(0, Math.PI, 0);
    followCamera.yaw = 0.25;
    followCamera.pitch = 0.42;
    updateCottageHudText();
  }

  function exitCottage(): void {
    if (!isIndoors) return;
    wakeUp();
    isIndoors = false;

    interior.root.visible = false;
    village.root.visible = true;
    car.root.visible = true;
    bike.root.visible = true;
    bus.root.visible = true;
    rabbits.forEach((r) => {
      r.doll.root.visible = true;
    });
    scene.fog = outdoorFog;
    scene.background = outdoorBg;
    sunLight.intensity = 1.95;
    hemiLight.intensity = 1.15;

    const actor = rabbits[activeIndex];
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(returnDoorPos);
    actor.doll.root.rotation.set(0, returnDoorYaw, 0);
    updateCottageHudText();
  }

  function handleCottageAction(): void {
    if (isIndoors) {
      if (isSleeping) {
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
      if (isSleeping) {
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
      cottageActionBtn.textContent = tr.cottage.enterPrompt;
      cottageStatusEl.textContent = '';
    }
  }

  cottageActionBtn.addEventListener('click', handleCottageAction);

  const BBQ_FOODS: BbqFoodId[] = ['marshmallow', 'sausage', 'corn', 'carrot', 'sweetPotato'];
  let bbqFoodIndex = 0;
  let isRoasting = false;
  let playerBbqSeatIndex = -1;
  let nearBbq = false;
  let roastElapsed = 0;
  let roastReadyShown = false;

  let isDriving = false;
  let nearCar = false;
  let honkBannerTimer = 0;

  // Autonomous NPC car driving state
  const CAR_LOOP_WAYPOINTS = [
    new THREE.Vector3(11.5, 0, 7.5),
    new THREE.Vector3(12.5, 0, -9.5),
    new THREE.Vector3(0.5, 0, -13.0),
    new THREE.Vector3(-12.2, 0, -9.2),
    new THREE.Vector3(-12.5, 0, 3.5),
    new THREE.Vector3(0.8, 0, 12.2),
  ];
  let npcDriver: RabbitActor | null = null;
  let npcDriveTimer = 0;
  let npcDriveCooldown = 3.5;
  let npcWaypointIndex = 0;
  let npcHonkTimer = 3.2;

  function ejectNpcDriver(): void {
    if (!npcDriver) return;
    const driver = npcDriver;
    npcDriver = null;
    driver.isNpcDriving = false;
    npcDriveTimer = 0;
    npcDriveCooldown = 9 + Math.random() * 6;
    const exitPos = new THREE.Vector3(-1.55, 0, 0)
      .applyQuaternion(car.root.quaternion)
      .add(car.root.position);
    exitPos.y = getTerrainHeight(exitPos.x, exitPos.z);
    scene.add(driver.doll.root);
    driver.doll.root.position.copy(exitPos);
    driver.doll.root.rotation.set(0, car.root.rotation.y, 0);
    driver.homePos.copy(exitPos);
  }

  function startNpcDriver(actor: RabbitActor): void {
    cancelNpcBbq(actor);
    actor.doll.setRoastingFood(null);
    npcDriver = actor;
    actor.isNpcDriving = true;
    npcDriveTimer = 11 + Math.random() * 5;
    npcHonkTimer = 2.8 + Math.random() * 2.5;

    // Pick closest forward scenic waypoint
    let bestIdx = 0;
    let bestDist = Infinity;
    CAR_LOOP_WAYPOINTS.forEach((wp, i) => {
      const d = wp.distanceTo(car.root.position);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = (i + 1) % CAR_LOOP_WAYPOINTS.length;
      }
    });
    npcWaypointIndex = bestIdx;

    car.driverSeat.add(actor.doll.root);
    actor.doll.root.position.set(0, 0, 0);
    actor.doll.root.rotation.set(0, 0, 0);

    const lines = t().car.npcDriveLines;
    actor.dialogueCloud.showTemporaryLine(
      lines[Math.floor(Math.random() * lines.length)],
      5.5
    );
  }

  function exitCar(): void {
    if (!isDriving) return;
    isDriving = false;
    honkBannerTimer = 0;
    const driver = rabbits[activeIndex];
    // Detach from car seat and place safely beside the left door
    const exitPos = new THREE.Vector3(-1.55, 0, 0).applyQuaternion(car.root.quaternion).add(car.root.position);
    exitPos.y = getTerrainHeight(exitPos.x, exitPos.z);
    scene.add(driver.doll.root);
    driver.doll.root.position.copy(exitPos);
    driver.doll.root.rotation.set(0, car.root.rotation.y, 0);
    driver.doll.setSelected(true);
    driver.velocity.set(0, 0, 0);
    driver.verticalVelocity = 0;
    driver.isGrounded = true;
    updateCarHudText();
  }

  function enterCar(): void {
    if (isDriving || !nearCar) return;
    if (npcDriver) {
      ejectNpcDriver();
    }
    stopRoasting();
    isDriving = true;
    const driver = rabbits[activeIndex];
    driver.velocity.set(0, 0, 0);
    driver.verticalVelocity = 0;
    driver.isGrounded = true;
    driver.doll.setSelected(false);
    car.driverSeat.add(driver.doll.root);
    driver.doll.root.position.set(0, 0, 0);
    driver.doll.root.rotation.set(0, 0, 0);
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

  // --- Vintage Pastel Bicycle (Player & Autonomous NPC Cycling) ---
  const BIKE_LOOP_WAYPOINTS = [
    new THREE.Vector3(-8.2, 0, 5.2),
    new THREE.Vector3(-8.5, 0, -5.5),
    new THREE.Vector3(0.0, 0, -8.8),
    new THREE.Vector3(8.5, 0, -5.2),
    new THREE.Vector3(8.0, 0, 5.5),
    new THREE.Vector3(0.0, 0, 8.2),
  ];
  let isBiking = false;
  let nearBike = false;
  let bellBannerTimer = 0;
  let npcBiker: RabbitActor | null = null;
  let npcBikeTimer = 0;
  let npcBikeCooldown = 5.0;
  let npcBikeWaypointIdx = 0;
  let npcBellTimer = 3.5;

  function ejectNpcBiker(): void {
    if (!npcBiker) return;
    const rider = npcBiker;
    npcBiker = null;
    rider.isNpcBiking = false;
    npcBikeTimer = 0;
    npcBikeCooldown = 9 + Math.random() * 6;
    const exitPos = new THREE.Vector3(-1.1, 0, 0)
      .applyQuaternion(bike.root.quaternion)
      .add(bike.root.position);
    exitPos.y = getTerrainHeight(exitPos.x, exitPos.z);
    scene.add(rider.doll.root);
    rider.doll.root.position.copy(exitPos);
    rider.doll.root.rotation.set(0, bike.root.rotation.y, 0);
    rider.homePos.copy(exitPos);
  }

  function startNpcBiker(actor: RabbitActor): void {
    cancelNpcBbq(actor);
    actor.doll.setRoastingFood(null);
    npcBiker = actor;
    actor.isNpcBiking = true;
    npcBikeTimer = 10 + Math.random() * 5;
    npcBellTimer = 2.6 + Math.random() * 2.5;
    npcBikeWaypointIdx = (npcBikeWaypointIdx + 1) % BIKE_LOOP_WAYPOINTS.length;

    bike.riderSeat.add(actor.doll.root);
    actor.doll.root.position.set(0, 0, 0);
    actor.doll.root.rotation.set(0, 0, 0);

    const lines = t().bike.npcRideLines;
    actor.dialogueCloud.showTemporaryLine(
      lines[Math.floor(Math.random() * lines.length)],
      5.0
    );
  }

  function exitBike(): void {
    if (!isBiking) return;
    isBiking = false;
    bellBannerTimer = 0;
    const rider = rabbits[activeIndex];
    const exitPos = new THREE.Vector3(-1.15, 0, 0)
      .applyQuaternion(bike.root.quaternion)
      .add(bike.root.position);
    exitPos.y = getTerrainHeight(exitPos.x, exitPos.z);
    scene.add(rider.doll.root);
    rider.doll.root.position.copy(exitPos);
    rider.doll.root.rotation.set(0, bike.root.rotation.y, 0);
    rider.doll.setSelected(true);
    rider.velocity.set(0, 0, 0);
    rider.verticalVelocity = 0;
    rider.isGrounded = true;
    updateBikeHudText();
  }

  function enterBike(): void {
    if (isBiking || !nearBike) return;
    if (npcBiker) ejectNpcBiker();
    stopRoasting();
    isBiking = true;
    const rider = rabbits[activeIndex];
    rider.velocity.set(0, 0, 0);
    rider.verticalVelocity = 0;
    rider.isGrounded = true;
    rider.doll.setSelected(false);
    bike.riderSeat.add(rider.doll.root);
    rider.doll.root.position.set(0, 0, 0);
    rider.doll.root.rotation.set(0, 0, 0);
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

  // --- Multi-Bunny Pastel Tour Bus (1 Driver + up to 4 Passenger Bunnies!) ---
  const BUS_LOOP_WAYPOINTS = [
    new THREE.Vector3(-4.5, 0, -12.5),
    new THREE.Vector3(12.0, 0, -11.5),
    new THREE.Vector3(14.0, 0, 5.5),
    new THREE.Vector3(0.0, 0, 12.5),
    new THREE.Vector3(-14.0, 0, 4.5),
    new THREE.Vector3(-13.5, 0, -8.5),
  ];
  let isDrivingBus = false;
  let nearBus = false;
  let busHonkTimer = 0;
  let playerSlidePhase: 'none' | 'climbing' | 'sliding' = 'none';
  let playerSlideProgress = 0;
  let playerSlideCooldown = 0;
  let busPassengers: RabbitActor[] = [];
  let npcBusDriver: RabbitActor | null = null;
  let npcBusTimer = 0;
  let npcBusCooldown = 7.5;
  let npcBusWaypointIdx = 0;
  let npcBusHonkTimer = 4.0;

  function disembarkBusPassengers(): void {
    busPassengers.forEach((p, idx) => {
      p.isOnBus = false;
      const side = idx % 2 === 0 ? -2.0 : 2.0;
      const zOff = (idx - 1.5) * 1.1;
      const dropPos = new THREE.Vector3(side, 0, zOff)
        .applyQuaternion(bus.root.quaternion)
        .add(bus.root.position);
      dropPos.y = getTerrainHeight(dropPos.x, dropPos.z);
      scene.add(p.doll.root);
      p.doll.root.position.copy(dropPos);
      p.doll.root.rotation.set(0, bus.root.rotation.y, 0);
      p.homePos.copy(dropPos);
    });
    busPassengers = [];
  }

  function boardNearbyBunniesOntoBus(maxCount = 4): void {
    const seats = bus.passengerSeats;
    const tr = t();
    const candidates = rabbits
      .map((r, idx) => ({ r, idx, d: r.doll.root.position.distanceTo(bus.root.position) }))
      .filter(
        ({ r, idx }) =>
          idx !== activeIndex &&
          !r.staysAtHome &&
          r !== npcBusDriver &&
          !r.isNpcDriving &&
          !r.isNpcBiking &&
          !r.isOnBus &&
          !r.inRingMatch &&
          r.bbqState === 'none'
      )
      .sort((a, b) => a.d - b.d);

    for (const { r, d } of candidates) {
      if (busPassengers.length >= Math.min(seats.length, maxCount)) break;
      if (d > 14 && busPassengers.length > 0) break;
      const seatIdx = busPassengers.length;
      cancelNpcBbq(r);
      r.doll.setRoastingFood(null);
      r.isOnBus = true;
      r.knockedDownTimer = 0;
      r.laiseeTimer = 0;
      seats[seatIdx].add(r.doll.root);
      r.doll.root.position.set(0, 0, 0);
      r.doll.root.rotation.set(0, 0, 0);
      busPassengers.push(r);
      const line = tr.bus.passengerLines[Math.floor(Math.random() * tr.bus.passengerLines.length)];
      r.dialogueCloud.showTemporaryLine(line, 4.8);
    }
    updateBusHudText();
  }

  function ejectNpcBusTour(): void {
    disembarkBusPassengers();
    if (!npcBusDriver) return;
    const drv = npcBusDriver;
    npcBusDriver = null;
    drv.isOnBus = false;
    npcBusTimer = 0;
    npcBusCooldown = 12 + Math.random() * 8;
    const exitPos = new THREE.Vector3(-2.1, 0, 1.4)
      .applyQuaternion(bus.root.quaternion)
      .add(bus.root.position);
    exitPos.y = getTerrainHeight(exitPos.x, exitPos.z);
    scene.add(drv.doll.root);
    drv.doll.root.position.copy(exitPos);
    drv.doll.root.rotation.set(0, bus.root.rotation.y, 0);
    drv.homePos.copy(exitPos);
  }

  function startNpcBusTour(driver: RabbitActor): void {
    cancelNpcBbq(driver);
    driver.doll.setRoastingFood(null);
    npcBusDriver = driver;
    driver.isOnBus = true;
    npcBusTimer = 13 + Math.random() * 5;
    npcBusHonkTimer = 3.5 + Math.random() * 2.5;
    npcBusWaypointIdx = (npcBusWaypointIdx + 1) % BUS_LOOP_WAYPOINTS.length;

    bus.driverSeat.add(driver.doll.root);
    driver.doll.root.position.set(0, 0, 0);
    driver.doll.root.rotation.set(0, 0, 0);
    driver.dialogueCloud.showTemporaryLine(t().bus.honkText, 4.5);

    // Invite up to 3 buddy bunnies to ride along in the back seats!
    boardNearbyBunniesOntoBus(3);
  }

  function exitBus(): void {
    if (!isDrivingBus) return;
    isDrivingBus = false;
    busHonkTimer = 0;
    disembarkBusPassengers();
    const driver = rabbits[activeIndex];
    driver.isOnBus = false;
    const exitPos = new THREE.Vector3(-2.1, 0, 1.4)
      .applyQuaternion(bus.root.quaternion)
      .add(bus.root.position);
    exitPos.y = getTerrainHeight(exitPos.x, exitPos.z);
    scene.add(driver.doll.root);
    driver.doll.root.position.copy(exitPos);
    driver.doll.root.rotation.set(0, bus.root.rotation.y, 0);
    driver.doll.setSelected(true);
    driver.velocity.set(0, 0, 0);
    driver.verticalVelocity = 0;
    driver.isGrounded = true;
    updateBusHudText();
  }

  function enterBus(): void {
    if (isDrivingBus || !nearBus) return;
    if (npcBusDriver) ejectNpcBusTour();
    stopRoasting();
    isDrivingBus = true;
    const driver = rabbits[activeIndex];
    driver.isOnBus = true;
    driver.velocity.set(0, 0, 0);
    driver.verticalVelocity = 0;
    driver.isGrounded = true;
    driver.doll.setSelected(false);
    bus.driverSeat.add(driver.doll.root);
    driver.doll.root.position.set(0, 0, 0);
    driver.doll.root.rotation.set(0, 0, 0);
    // Automatically welcome nearby bunnies onto the back seats!
    boardNearbyBunniesOntoBus(4);
    updateBusHudText();
  }

  function toggleBus(): void {
    if (isDrivingBus) {
      exitBus();
    } else if (nearBus) {
      enterBus();
    }
  }

  function updateBusHudText(): void {
    const tr = t();
    busToggleBtn.textContent = isDrivingBus ? tr.bus.exitPrompt : tr.bus.enterPrompt;
    busBoardBtn.textContent = `${tr.bus.boardBtn} (${busPassengers.length}/4)`;
    busBoardBtn.classList.toggle('hidden', !isDrivingBus);
    if (!isDrivingBus) {
      busStatusEl.textContent = '';
    } else if (busHonkTimer > 0) {
      busStatusEl.textContent = tr.bus.honkText;
    } else {
      busStatusEl.textContent = tr.bus.drivingHint;
    }
  }

  busToggleBtn.addEventListener('click', toggleBus);
  busBoardBtn.addEventListener('click', () => boardNearbyBunniesOntoBus(4));

  function stopRoasting(): void {
    if (!isRoasting) return;
    isRoasting = false;
    playerBbqSeatIndex = -1;
    roastElapsed = 0;
    roastReadyShown = false;
    rabbits[activeIndex].doll.setRoastingFood(null);
    updateBbqHudText();
    updateCarHudText();
    updateBikeHudText();
    updateBusHudText();
    updateCottageHudText();
  }

  function toggleRoasting(): void {
    if (!nearBbq) return;
    if (isRoasting) {
      stopRoasting();
    } else {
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
      actor.doll.root.position.copy(village.bbqSeats[bestSeat]);
      updateBbqHudText();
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
    updateCarHudText();
    updateBikeHudText();
    updateBusHudText();
    updateCottageHudText();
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

  function selectRabbit(index: number): void {
    if (index < 0 || index >= rabbits.length) return;
    if (isIndoors) {
      exitCottage();
    }
    // Detach the previous rabbit even when taking over an NPC vehicle below.
    exitCar();
    exitBike();
    exitBus();
    stopRoasting();
    playerSlidePhase = 'none';
    // If the user switches to the bunny currently NPC-driving, seamlessly take over the wheel!
    const targetActor = rabbits[index];
    if (npcDriver && npcDriver === targetActor) {
      npcDriver = null;
      targetActor.isNpcDriving = false;
      isDriving = true;
      activeIndex = index;
      rabbits.forEach((actor, idx) => actor.doll.setSelected(false && idx === activeIndex));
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
      isDrivingBus = true;
      activeIndex = index;
      rabbits.forEach((actor) => actor.doll.setSelected(false));
      pillButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
      updateBusHudText();
      return;
    }
    if (busPassengers.includes(targetActor)) {
      ejectNpcBusTour();
    }
    activeIndex = index;
    rabbits.forEach((actor, idx) => {
      actor.doll.setSelected(idx === activeIndex);
    });
    pillButtons.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === activeIndex);
    });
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

  function applyLocale(locale: Locale): void {
    setLocale(locale);
    const tr = t();
    document.documentElement.lang = locale;
    document.title = tr.pageTitle;
    titleEl.textContent = tr.appTitle;
    subtitleEl.textContent = tr.appSubtitle;
    ctrlMoveEl.textContent = tr.controls.move;
    ctrlSprintEl.textContent = tr.controls.sprint;
    ctrlHopEl.textContent = tr.controls.hop;
    ctrlFlyEl.textContent = tr.controls.fly;
    ctrlOrbitEl.textContent = tr.controls.orbit;
    ctrlZoomEl.textContent = tr.controls.zoom;
    ctrlClickKeyEl.textContent = tr.controls.clickRabbitKey;
    ctrlSwitchEl.textContent = tr.controls.switchRabbit;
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
    updateCarHudText();
    updateBikeHudText();
    updateBusHudText();
    updateCottageHudText();
  }

  langZhBtn.addEventListener('click', () => applyLocale('zh-TW'));
  langEnBtn.addEventListener('click', () => applyLocale('en'));

  applyLocale(getLocale());
  selectRabbit(0);

  // Number keys 1-9 and 0 (for #10) to quick-switch rabbit dolls; E to BBQ; R to swap food
  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      if (idx < rabbits.length) {
        selectRabbit(idx);
      }
    } else if (e.key === '0' && rabbits.length >= 10) {
      selectRabbit(9);
    } else if (e.code === 'KeyE' && !e.repeat) {
      if (
        isIndoors ||
        (!isDriving && !isBiking && !isDrivingBus && !nearCar && !nearBike && !nearBus && !nearBbq && nearDoor)
      ) {
        handleCottageAction();
      } else if (isDrivingBus || nearBus) {
        toggleBus();
      } else if (isDriving || nearCar) {
        toggleCar();
      } else if (isBiking || nearBike) {
        toggleBike();
      } else {
        toggleRoasting();
      }
    } else if (e.code === 'KeyG' && !e.repeat && isDrivingBus) {
      boardNearbyBunniesOntoBus(4);
    } else if (e.code === 'KeyR' && !e.repeat && nearBbq) {
      swapBbqFood();
    } else if (e.code === 'KeyP' && !e.repeat) {
      triggerPlayerShove();
    }
  });

  // --- Click any rabbit in 3D to switch control ---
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
    if (!followCamera.wasClick()) return;
    const picked = pickRabbitAtEvent(e);
    if (picked !== -1) {
      selectRabbit(picked);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const picked = pickRabbitAtEvent(e);
    canvas.classList.toggle('hovering-rabbit', picked !== -1);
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

  function animate(): void {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    const activeActor = rabbits[activeIndex];

    // Feed touch / virtual joystick inputs into player controller & vehicles
    const controlMode = isIndoors
      ? 'indoor'
      : isDrivingBus
        ? 'bus'
        : isDriving
          ? 'car'
          : isBiking
            ? 'bike'
            : 'foot';
    mobileControls.setMode(controlMode, playerController.isHelicopterToggled());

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

    if (isIndoors) {
      // Cozy indoor bedroom loop
      bbqPromptEl.classList.add('hidden');
      carPromptEl.classList.add('hidden');
      bikePromptEl.classList.add('hidden');
      busPromptEl.classList.add('hidden');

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
      const prevNearBed = nearBed;
      const prevNearExit = nearIndoorExit;
      nearBed = !isSleeping && p.distanceTo(interior.bedSpot) < 2.25;
      nearIndoorExit = !isSleeping && !nearBed && p.distanceTo(interior.doorPos) < 2.1;
      if (prevNearBed !== nearBed || prevNearExit !== nearIndoorExit) {
        updateCottageHudText();
      }
      cottagePromptEl.classList.toggle('hidden', !(isSleeping || nearBed || nearIndoorExit));

      interior.update(dt, elapsed, isSleeping);
      followCamera.update(p, dt, true);
      renderer.render(scene, camera);
      return;
    }

    // Autonomous NPC car driving when player isn't driving
    if (!isDriving) {
      if (npcDriver) {
        npcDriveTimer -= dt;
        npcHonkTimer -= dt;
        const wp = CAR_LOOP_WAYPOINTS[npcWaypointIndex];
        if (Math.hypot(wp.x - car.root.position.x, wp.z - car.root.position.z) < 3.0) {
          npcWaypointIndex = (npcWaypointIndex + 1) % CAR_LOOP_WAYPOINTS.length;
        }
        let shouldHonk = false;
        if (npcHonkTimer <= 0) {
          shouldHonk = true;
          npcHonkTimer = 3.5 + Math.random() * 3.0;
          const lines = t().car.npcDriveLines;
          npcDriver.dialogueCloud.showTemporaryLine(
            lines[Math.floor(Math.random() * lines.length)],
            4.0
          );
        }
        car.updateAutonomous(dt, CAR_LOOP_WAYPOINTS[npcWaypointIndex], village.colliders, shouldHonk);
        if (npcDriveTimer <= 0) {
          ejectNpcDriver();
        }
      } else {
        car.update(dt, false, village.colliders);
        npcDriveCooldown -= dt;
        if (npcDriveCooldown <= 0) {
          // Pick a nearby free non-controlled bunny to hop in and cruise!
          let candidate: RabbitActor | null = null;
          let bestDist = Infinity;
          for (let i = 0; i < rabbits.length; i++) {
            if (i === activeIndex) continue;
            const r = rabbits[i];
            if (r.staysAtHome) continue;
            if (r.interactionMode !== 'none' || r.bbqState !== 'none' || r.isNpcBiking || r.isOnBus) continue;
            const d = r.doll.root.position.distanceTo(car.root.position);
            if (d < bestDist) {
              bestDist = d;
              candidate = r;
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
        vehicleTouchInput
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
        if (npcBikeTimer <= 0) {
          ejectNpcBiker();
        }
      } else {
        bike.update(dt, false, village.colliders);
        npcBikeCooldown -= dt;
        if (npcBikeCooldown <= 0) {
          let candidate: RabbitActor | null = null;
          let bestDist = Infinity;
          for (let i = 0; i < rabbits.length; i++) {
            if (i === activeIndex) continue;
            const r = rabbits[i];
            if (r.staysAtHome) continue;
            if (r.interactionMode !== 'none' || r.bbqState !== 'none' || r.isNpcDriving || r.isOnBus) continue;
            const d = r.doll.root.position.distanceTo(bike.root.position);
            if (d < bestDist) {
              bestDist = d;
              candidate = r;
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
        vehicleTouchInput
      );
    }

    if (bellBannerTimer > 0) {
      bellBannerTimer = Math.max(0, bellBannerTimer - dt);
      if (bellBannerTimer === 0) {
        updateBikeHudText();
      }
    }

    // Autonomous NPC Tour Bus trips when player isn't driving the bus
    if (!isDrivingBus) {
      if (npcBusDriver) {
        npcBusTimer -= dt;
        npcBusHonkTimer -= dt;
        const wp = BUS_LOOP_WAYPOINTS[npcBusWaypointIdx];
        if (Math.hypot(wp.x - bus.root.position.x, wp.z - bus.root.position.z) < 3.4) {
          npcBusWaypointIdx = (npcBusWaypointIdx + 1) % BUS_LOOP_WAYPOINTS.length;
        }
        let shouldHonk = false;
        if (npcBusHonkTimer <= 0) {
          shouldHonk = true;
          npcBusHonkTimer = 4.2 + Math.random() * 3.0;
          if (busPassengers.length > 0) {
            const p = busPassengers[Math.floor(Math.random() * busPassengers.length)];
            const lines = t().bus.passengerLines;
            p.dialogueCloud.showTemporaryLine(lines[Math.floor(Math.random() * lines.length)], 3.8);
          }
        }
        bus.updateAutonomous(dt, BUS_LOOP_WAYPOINTS[npcBusWaypointIdx], village.colliders, shouldHonk);
        if (npcBusTimer <= 0) {
          ejectNpcBusTour();
        }
      } else {
        bus.update(dt, false, village.colliders);
        npcBusCooldown -= dt;
        if (npcBusCooldown <= 0) {
          let candidate: RabbitActor | null = null;
          let bestDist = Infinity;
          for (let i = 0; i < rabbits.length; i++) {
            if (i === activeIndex) continue;
            const r = rabbits[i];
            if (r.staysAtHome) continue;
            if (r.interactionMode !== 'none' || r.bbqState !== 'none' || r.isNpcDriving || r.isNpcBiking || r.isOnBus) continue;
            const d = r.doll.root.position.distanceTo(bus.root.position);
            if (d < bestDist) {
              bestDist = d;
              candidate = r;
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
        vehicleTouchInput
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

    if (playerSlidePhase !== 'none') {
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
    } else if (isDrivingBus) {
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
    } else {
      playerController.update(
        activeActor,
        followCamera.yaw,
        dt,
        elapsed,
        village.colliders,
        false
      );
    }

    // Active world position (vehicle when riding, rabbit when on foot)
    const activePos = isDrivingBus
      ? bus.root.position
      : isDriving
        ? car.root.position
        : isBiking
          ? bike.root.position
          : activeActor.doll.root.position;

    // Super-bouncy park trampoline & automatic climb-and-slide when stepping onto the slide stairs!
    if (!isDriving && !isBiking && !isDrivingBus && !isRoasting && playerSlidePhase === 'none') {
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

    // Bus proximity prompt
    const distToBus = Math.hypot(
      activePos.x - bus.root.position.x,
      activePos.z - bus.root.position.z
    );
    nearBus = !isDrivingBus && !isDriving && !isBiking && distToBus < 4.3;
    busPromptEl.classList.toggle('hidden', !(isDrivingBus || nearBus));

    // Car proximity prompt
    const distToCar = Math.hypot(
      activePos.x - car.root.position.x,
      activePos.z - car.root.position.z
    );
    nearCar = !isDriving && !isBiking && !isDrivingBus && !nearBus && distToCar < 3.6;
    carPromptEl.classList.toggle('hidden', !(isDriving || nearCar));

    // Bike proximity prompt
    const distToBike = Math.hypot(
      activePos.x - bike.root.position.x,
      activePos.z - bike.root.position.z
    );
    nearBike = !isBiking && !isDriving && !isDrivingBus && !nearCar && !nearBus && distToBike < 3.2;
    bikePromptEl.classList.toggle('hidden', !(isBiking || nearBike));

    // BBQ proximity & cozy roasting state (hidden while riding or next to vehicle)
    const distToBbq = Math.hypot(
      activePos.x - village.bbqSpot.x,
      activePos.z - village.bbqSpot.z
    );
    nearBbq = !isDriving && !isBiking && !isDrivingBus && !nearCar && !nearBike && !nearBus && distToBbq < 4.4;
    bbqPromptEl.classList.toggle('hidden', !nearBbq);

    // Cottage front-door proximity (hidden while riding or near vehicle/BBQ)
    let closestDoor: CottageDoorSpot | null = null;
    if (!isDriving && !isBiking && !isDrivingBus && !nearCar && !nearBike && !nearBus && !nearBbq) {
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

    if (isRoasting) {
      if (!nearBbq) {
        stopRoasting();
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
          updateBbqHudText();
        }
      }
    }

    updateRabbitInteractions(
      rabbits,
      activeIndex,
      dt,
      village.bbqSpot,
      village.bbqSeats,
      playerBbqSeatIndex,
      village.boxingRingCenter,
      village.parkPlaySpots
    );

    for (let i = 0; i < rabbits.length; i++) {
      const isPlayer = i === activeIndex;
      const actor = rabbits[i];
      if (!isPlayer) {
        if (actor.isNpcDriving) {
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
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed: Math.abs(bus.speed),
            maxSpeed: 10,
            verticalVelocity: bus.verticalVelocity,
            isGrounded: bus.isGrounded,
            justLanded: false,
            driving: true,
          });
        } else {
          updateAutonomousRabbit(
            actor,
            dt,
            elapsed,
            village.colliders,
            village.bbqSpot,
            village.slidePath,
            thorScarf.isLightningFor(actor)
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
      // Keep dialogue cloud visible even if player is controlling 訓覺兔 during the sacred Thor Shawl chant!
      const hideCloud = isPlayer && !thorScarf.isActiveFor(actor);
      actor.dialogueCloud.update(dt, elapsed, hideCloud, distToPlayer);
    }

    thorScarf.update(dt, elapsed);

    // Soft plushie-to-plushie collision so bunnies don't clip through each other
    resolveRabbitCollisions(rabbits, activeIndex, isDriving || isBiking || isDrivingBus, isRoasting);

    // --- Vehicle Physical Space & Launch-Into-The-Air Collisions ---
    // Size hierarchy: Bus (3) > Car (2) > Bike (1) > Bunny on foot (0)
    const vehicles = [
      {
        kind: 'bus' as const,
        tier: 3,
        radius: 1.95,
        pos: bus.root.position,
        speed: bus.speed,
        stop: () => {
          bus.speed *= 0.2;
        },
        launch: null as ((vx: number, vy: number, vz: number) => void) | null,
        rider: isDrivingBus ? activeActor : npcBusDriver,
      },
      {
        kind: 'car' as const,
        tier: 2,
        radius: 1.4,
        pos: car.root.position,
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
            const impact = THREE.MathUtils.clamp(Math.abs(big.speed) * 1.15, 7.5, 16);
            small.launch(nx * impact, 12.5 + Math.random() * 2.5, nz * impact);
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
          (isPlayer && (isDriving || isBiking || isDrivingBus));
        if (onAnyVehicle || (!isPlayer && actor.staysAtHome)) continue;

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

          if (Math.abs(v.speed) > 2.0) {
            const launchSpeed = THREE.MathUtils.clamp(Math.abs(v.speed) * 1.05, 6.5, 14);
            if (isPlayer) {
              if (isRoasting) stopRoasting();
              actor.velocity.set(nx * launchSpeed, 0, nz * launchSpeed);
              actor.verticalVelocity = 12.5 + v.tier * 1.2;
              actor.isGrounded = false;
              if (actor.doll.config.id === 'bluebell') {
                thorScarf.trigger(actor);
              }
            } else if (actor.knockedDownTimer <= 0.4) {
              cancelNpcBbq(actor);
              actor.knockVelocity.set(nx * launchSpeed, 0, nz * launchSpeed);
              actor.verticalVelocity = 12.0 + v.tier * 1.4;
              actor.isGrounded = false;
              actor.knockedDownTimer = actor.doll.config.id === 'bluebell' ? 3.8 : 2.8;
              if (actor.doll.config.id === 'bluebell') {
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

    village.update(dt, elapsed);
    followCamera.update(activePos, dt);

    renderer.render(scene, camera);
  }

  animate();
}

init();
