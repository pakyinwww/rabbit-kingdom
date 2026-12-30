import * as THREE from 'three';
import { addIndoorShadowSpotLight, freezeStaticMatrices } from '../config/performance';
import { DialogueCloud } from '../entities/DialogueCloud';
import { RabbitDoll } from '../entities/RabbitDoll';
import { getLocale } from '../i18n/translations';
import {
  CANOLA_OIL_KING_CONFIG,
  PEANUT_OIL_KING_CONFIG,
  type LobbyDialogueCloudEntry,
} from './Apartment256LobbyInterior';
import type { CircleCollider } from './CottageVillage';
import {
  getHomeBedBlanketStyle,
  RABBIT_HOME_SPEC_BY_ID,
  type RabbitHomeActivityAnim,
  type RabbitHomeFloorStyle,
  type RabbitHomeSpec,
} from './rabbitHomesData';
import type { SleepBlanketStyle } from '../textures/bedBlanketTextures';
import {
  buildDetailedBed,
  buildDetailedNightstand,
  buildDetailedWindow,
  buildRoomStorytellingDecor,
  createRoomPalette,
} from './rabbitHomeDecor';
import { buildDetailedHobbyStation } from './rabbitHomeHobbies';
import {
  createRabbitHomeGatheringStage,
  type RabbitHomeGatheringStage,
} from './rabbitHomeGatheringProps';
import type { HomeGatheringActivity } from '../i18n/homeGatheringDialogues';

export interface RabbitHomeHobbySpot {
  pos: THREE.Vector3;
  standPos: THREE.Vector3;
  yaw: number;
  isSeated: boolean;
  anim: RabbitHomeActivityAnim;
  actionZh: string;
  actionEn: string;
  statusZh: string;
  statusEn: string;
}

export interface RabbitHomeRoomInstance {
  spec: RabbitHomeSpec;
  bedBlanketStyle: SleepBlanketStyle;
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  doorPos: THREE.Vector3;
  isOnExitMat: (pos: THREE.Vector3) => boolean;
  restSpot: THREE.Vector3;
  getRestSleepPos: (scale?: number, out?: THREE.Vector3, slotIndex?: number) => THREE.Vector3;
  hobbySpot: THREE.Vector3;
  hobbyActorPos: THREE.Vector3;
  hobbyActorYaw: number;
  hobbyIsSeated: boolean;
  /** Multiple hobby actor anchors (slot 0 & slot 1 for shared homes so roommates never overlap!). */
  hobbyActorSpots: RabbitHomeHobbySpot[];
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  /** Dynamic center-rug staging for home gatherings (chat, boardgame, tryOn, snacks). */
  setGatheringActivity: (activity: HomeGatheringActivity | null) => void;
  getGatheringStage: () => RabbitHomeGatheringStage | null;
  getAllColliders: () => CircleCollider[];
  triggerBoardGameRoll: (slotIndex: number) => void;
  triggerGatheringAction: (slotIndex?: number) => void;
  getDialogueClouds?: () => LobbyDialogueCloudEntry[];
  update: (dt: number, elapsed: number, someoneSleeping: boolean, cameraPos?: THREE.Vector3) => void;
}

export interface RabbitHomeInteriorManager {
  root: THREE.Group;
  showHome: (rabbitId: string) => RabbitHomeRoomInstance;
  hideAll: () => void;
  getActiveRoom: () => RabbitHomeRoomInstance | null;
}

const floorTexCache = new Map<RabbitHomeFloorStyle, THREE.CanvasTexture>();

function getFloorTexture(style: RabbitHomeFloorStyle): THREE.CanvasTexture {
  const cached = floorTexCache.get(style);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  if (style === 'tatami') {
    ctx.fillStyle = '#d4ca96';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(155, 145, 92, 0.18)';
    for (let y = 0; y < size; y += 4) ctx.fillRect(0, y, size, 1.5);
    ctx.strokeStyle = '#4e6346';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, size - 8, size / 2 - 8);
    ctx.strokeRect(4, size / 2 + 4, size - 8, size / 2 - 8);
  } else if (style === 'marble') {
    ctx.fillStyle = '#f2eee8';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(182, 170, 158, 0.32)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, size / 2, size / 2);
    ctx.strokeRect(size / 2, size / 2, size / 2, size / 2);
    ctx.strokeStyle = 'rgba(195, 180, 168, 0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.bezierCurveTo(80, 72, 160, 26, 256, 66);
    ctx.moveTo(0, 180);
    ctx.bezierCurveTo(96, 155, 175, 210, 256, 170);
    ctx.stroke();
  } else if (style === 'checker') {
    const step = 64;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#fff9f2' : '#f5dce1';
        ctx.fillRect(c * step, r * step, step, step);
      }
    }
  } else if (style === 'pastel') {
    ctx.fillStyle = '#eef2fa';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(160, 180, 220, 0.14)';
    for (let y = 0; y < size; y += 32) {
      for (let x = y % 64 === 0 ? 0 : 16; x < size; x += 32) {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (style === 'slate') {
    ctx.fillStyle = '#3a3942';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    for (let y = 0; y < size; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
    for (let x = 0; x < size; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
  } else {
    // Warm oak wood planks with grain & end joints
    ctx.fillStyle = '#d3b289';
    ctx.fillRect(0, 0, size, size);
    const plankH = 32;
    for (let row = 0; row < size / plankH; row++) {
      const y = row * plankH;
      const tone = ((row % 3) - 1) * 7;
      ctx.fillStyle = `rgb(${210 + tone}, ${176 + tone}, ${134 + tone})`;
      ctx.fillRect(0, y, size, plankH - 1);
      ctx.fillStyle = 'rgba(130, 92, 54, 0.14)';
      for (let g = 5; g < plankH - 3; g += 7) ctx.fillRect(0, y + g, size, 1.5);
      ctx.fillStyle = 'rgba(105, 72, 42, 0.28)';
      ctx.fillRect(0, y + plankH - 1, size, 1);
      const jointX = ((row * 97 + 36) % (size - 32)) + 16;
      ctx.fillRect(jointX, y, 1.5, plankH);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.4, 3.0);
  tex.colorSpace = THREE.SRGBColorSpace;
  floorTexCache.set(style, tex);
  return tex;
}

function createWallPosterTexture(spec: RabbitHomeSpec): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#fffaf4');
  grad.addColorStop(1, spec.interiorWallColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = spec.roofColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.strokeStyle = spec.accentColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  // Cute rabbit ear silhouette emblem at top center
  ctx.fillStyle = spec.roofColor;
  ctx.beginPath();
  ctx.ellipse(w / 2 - 14, 62, 8, 22, -0.18, 0, Math.PI * 2);
  ctx.ellipse(w / 2 + 14, 62, 8, 22, 0.18, 0, Math.PI * 2);
  ctx.arc(w / 2, 86, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#332822';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 44px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText(spec.homeNameZh, w / 2, 154);

  ctx.fillStyle = '#756256';
  ctx.font = '700 24px "Nunito", "Segoe UI", sans-serif';
  ctx.fillText(spec.signSubEn, w / 2, 204);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRugTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle woven fabric grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  for (let y = 0; y < size; y += 6) ctx.fillRect(0, y, size, 2);

  // Double woven ornamental borders
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 12;
  ctx.strokeRect(16, 16, size - 32, size - 32);

  ctx.strokeStyle = 'rgba(255, 250, 240, 0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, size - 60, size - 60);

  // Woven diamond lattice motif
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.25;
  for (let y = 52; y < size - 40; y += 38) {
    for (let x = 52; x < size - 40; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, y - 9);
      ctx.lineTo(x + 9, y);
      ctx.lineTo(x, y + 9);
      ctx.lineTo(x - 9, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Center medallion ring
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.32)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(size / 2, size / 2, 54, 38, 0, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDoormatTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  // Coir woven texture lines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 1.5);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Cute rabbit ear emblem + WELCOME text
  ctx.fillStyle = '#fffaf2';
  ctx.font = '800 30px "Nunito", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WELCOME', w / 2, h / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createZzzSprite(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '800 68px "Nunito", "Segoe UI", sans-serif';
  ctx.fillStyle = '#fff9f0';
  ctx.strokeStyle = '#7c6b94';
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
  sprite.userData.dynamicMatrix = true;
  return sprite;
}

function buildSingleRabbitRoom(spec: RabbitHomeSpec): RabbitHomeRoomInstance {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 9.0;
  const roomD = 7.4;
  const roomH = 4.5;

  const bedBlanketStyle = getHomeBedBlanketStyle(spec);
  const palette = createRoomPalette(spec, bedBlanketStyle);
  const { wallMat, trimMat, roofTintMat, goldMat, sheetMat } = palette;

  // Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({
      map: getFloorTexture(spec.interiorFloorStyle),
      roughness: 0.84,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Center themed woven rug + decorative braided fringe edges
  const rugW = 4.4;
  const rugD = 3.0;
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(rugW, 0.022, rugD),
    new THREE.MeshStandardMaterial({
      map: createRugTexture(spec.rugColor, spec.rugAccentColor),
      roughness: 0.94,
    })
  );
  rug.position.set(0, 0.011, 0.35);
  rug.receiveShadow = true;
  root.add(rug);

  // Subtle cream fringe strips along left & right ends of the rug
  for (const sx of [-1, 1]) {
    for (let f = -6; f <= 6; f++) {
      const tassel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.04), sheetMat);
      tassel.position.set(sx * (rugW / 2 + 0.055), 0.008, 0.35 + f * 0.21);
      root.add(tassel);
    }
  }

  // Camera-cutaway walls
  const backWallGroup = new THREE.Group();
  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  root.add(backWallGroup, leftWallGroup, rightWallGroup);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.3, roomH, 0.24), wallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWall.receiveShadow = true;
  backWallGroup.add(backWall);

  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.24, 0.08), trimMat);
  backBaseboard.position.set(0, 0.12, -roomD / 2 + 0.14);
  backWallGroup.add(backBaseboard);

  // Ornate multi-layered framed personalized home poster + brass gallery picture light
  const posterGroup = new THREE.Group();
  posterGroup.position.set(0, 2.7, -roomD / 2 + 0.16);
  backWallGroup.add(posterGroup);

  const posterOuter = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.46, 0.07), roofTintMat);
  const posterFillet = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.32, 0.085), goldMat);
  const posterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.48, 1.22),
    new THREE.MeshStandardMaterial({ map: createWallPosterTexture(spec), roughness: 0.42 })
  );
  posterFace.position.z = 0.048;
  // Brass museum picture light bar above poster
  const pLightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 10), goldMat);
  pLightBar.rotation.z = Math.PI / 2;
  pLightBar.position.set(0, 0.84, 0.14);
  const pLightGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.02, 0.03),
    new THREE.MeshStandardMaterial({
      color: '#fff6d6',
      emissive: '#ffdf8c',
      emissiveIntensity: 1.2,
    })
  );
  pLightGlow.position.set(0, 0.815, 0.14);
  for (const ax of [-0.26, 0.26]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), goldMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(ax, 0.84, 0.06);
    posterGroup.add(arm);
  }
  posterGroup.add(posterOuter, posterFillet, posterFace, pLightBar, pLightGlow);

  // Left wall + detailed sunlit window with sill, mullions, curtains & flower pot
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, roomH, roomD), wallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWall.receiveShadow = true;
  leftWallGroup.add(leftWall);

  const detailedWindow = buildDetailedWindow(spec, palette);
  detailedWindow.position.set(-roomW / 2 + 0.12, 2.48, 0.55);
  leftWallGroup.add(detailedWindow);

  // Right wall
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, roomH, roomD), wallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWall.receiveShadow = true;
  rightWallGroup.add(rightWall);

  // Architectural trim, wall shelf, wall clock, mini art frames, corner plant, slippers & ceiling pendant
  buildRoomStorytellingDecor({
    spec,
    palette,
    roomW,
    roomD,
    roomH,
    backWallGroup,
    leftWallGroup,
    rightWallGroup,
    root,
  });

  // Front exit woven WELCOME doormat
  const doorPos = new THREE.Vector3(0, 0, roomD / 2 - 0.55);
  const doorMatW = 1.9;
  const doorMatD = 1.0;
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(doorMatW, 0.04, doorMatD),
    new THREE.MeshStandardMaterial({
      map: createDoormatTexture(spec.roofColor, spec.accentColor),
      roughness: 0.92,
    })
  );
  doormat.position.set(doorPos.x, 0.02, doorPos.z);
  doormat.receiveShadow = true;
  root.add(doormat);

  // --- LEFT SIDE: Detailed Personalized Rest Bed / Futon ---
  const bedX = -2.45;
  const bedZ = -1.75;
  const isTatamiBed = spec.interiorFloorStyle === 'tatami';
  const isGiantBed = spec.archStyle === 'giantCabin';
  const isSharedBed = spec.ownerIds.length > 1;
  const isCloudBed = spec.archStyle === 'sleepyCloud';
  const bedW = isGiantBed || isSharedBed ? 2.65 : isCloudBed ? 2.55 : 2.15;
  const bedL = isGiantBed || isSharedBed ? 2.75 : 2.55;
  const bedTopY = isTatamiBed ? 0.22 : isCloudBed ? 0.62 : 0.52;
  const duvetTopY = bedTopY + (isCloudBed ? 0.2 : 0.11);
  // Headboard sits at bedZ - bedL / 2; pillow rests cleanly in front of headboard with plenty of clearance even for giant 巨B!
  const bedHeadZ = bedZ - bedL / 2 + 0.56;

  const bedGroup = buildDetailedBed({
    spec,
    palette,
    bedW,
    bedL,
    bedTopY,
    isTatamiBed,
    isCloudBed,
  });
  bedGroup.position.set(bedX, 0, bedZ);
  root.add(bedGroup);

  // Detailed bedside nightstand with drawers, articulated table lamp, alarm clock & bedtime book
  const nightstand = buildDetailedNightstand(spec, palette);
  nightstand.position.set(bedX + bedW / 2 + 0.45, 0, bedZ - bedL / 2 + 0.35);
  root.add(nightstand);

  // Floating Zzz sprites above bed when someone is sleeping
  const zzzSprites = [createZzzSprite(), createZzzSprite(), createZzzSprite()];
  zzzSprites.forEach((s) => root.add(s));

  // --- RIGHT SIDE: Detailed Bespoke Hobby Station (Unique per rabbit!) ---
  const hobbyGroup = new THREE.Group();
  const hx = 2.25;
  const hz = -1.25;
  hobbyGroup.position.set(hx, 0, hz);
  root.add(hobbyGroup);

  const colliders: CircleCollider[] = [
    { x: bedX, z: bedZ, radius: isGiantBed ? 1.48 : 1.25 },
    { x: bedX + bedW / 2 + 0.45, z: bedZ - bedL / 2 + 0.35, radius: 0.4 },
    { x: hx, z: hz, radius: 1.08 },
    // Corner floor plant collider (front-left)
    { x: -roomW / 2 + 0.62, z: roomD / 2 - 0.65, radius: 0.45 },
  ];

  const {
    hobbyActorPos,
    hobbyActorYaw,
    hobbyIsSeated,
    customHobbySpots,
    spinDisc,
    festiveLights,
    animatedOrbiters,
  } = buildDetailedHobbyStation({
    spec,
    palette,
    hobbyGroup,
    hx,
    hz,
    colliders,
  });

  // Warm cozy room lighting
  const roomAmbient = new THREE.HemisphereLight('#fff8ed', '#cbb092', 0.98);
  root.add(roomAmbient);

  addIndoorShadowSpotLight(root, '#ffe8be', 2.35, 15, 1.35, [0, 3.9, 0.15], [0, 0, 0.15]);

  // Freeze static furniture matrices for silky 60fps performance
  freezeStaticMatrices(root);

  // Resident Middle Eastern Oil Kings (芥花籽油王 & 花生油王) lounging inside their Golden Palace!
  const OIL_KINGS_PALACE_CHAT: Record<
    'zh-TW' | 'en',
    Array<{ speaker: 'canola' | 'peanut'; text: string }>
  > = {
    'zh-TW': [
      { speaker: 'canola', text: '阿薩拉姆～歡迎光臨油王黃金宮殿！快坐前面張皇室軟墊飲杯薄荷茶！👑🫖' },
      { speaker: 'peanut', text: '哈比比！呢櫃金條同特級花生油隨便睇，唔使客氣呀～ 💰🥜' },
      { speaker: 'canola', text: '講真，我支冷壓黃金芥花籽油色澤清透，係全村最尊貴嘅靚油！🛢️✨' },
      { speaker: 'peanut', text: '唓～講起炒菜鑊氣同濃香，一定係我頂級花生油贏晒！🔥🥜' },
      { speaker: 'canola', text: '算啦唔好嘈～我哋合住呢座黃金宮殿，兩種靚油缺一不可！👑💛' },
      { speaker: 'peanut', text: '講得啱！客人攰嘅話，隔籬張皇家金紗大床隨時借你瞓陣～ 🛏️👑' },
    ],
    en: [
      { speaker: 'canola', text: 'Salaam~ Welcome to the Oil Kings’ Golden Palace! Sit on the royal cushion for mint tea! 👑🫖' },
      { speaker: 'peanut', text: 'Habibi! Admire our gold bullion vault and vintage peanut oil—make yourself at home~ 💰🥜' },
      { speaker: 'canola', text: 'Honestly, my cold-pressed golden canola oil gleams like liquid sunlight! 🛢️✨' },
      { speaker: 'peanut', text: 'Please~ For sizzling wok aroma, my roasted peanut oil wears the crown! 🔥🥜' },
      { speaker: 'canola', text: 'Haha no need to argue—two great oils make one legendary Golden Palace! 👑💛' },
      { speaker: 'peanut', text: 'True! And guests are welcome to nap in our gilded canopy bed anytime~ 🛏️👑' },
    ],
  };

  let palaceResidents: {
    canolaDoll: RabbitDoll;
    peanutDoll: RabbitDoll;
    canolaCloud: DialogueCloud;
    peanutCloud: DialogueCloud;
    chatTimer: number;
    chatStep: number;
  } | null = null;

  if (spec.archStyle === 'oilKingsPalace') {
    const canolaDoll = new RabbitDoll(CANOLA_OIL_KING_CONFIG);
    const peanutDoll = new RabbitDoll(PEANUT_OIL_KING_CONFIG);
    canolaDoll.setSelected(false);
    peanutDoll.setSelected(false);
    canolaDoll.root.position.set(
      hx - 1.05,
      0.18 - canolaDoll.getSeatedRootOffset(),
      hz + 0.18
    );
    canolaDoll.root.rotation.set(0, 0.72, 0);
    peanutDoll.root.position.set(
      hx + 1.05,
      0.18 - peanutDoll.getSeatedRootOffset(),
      hz + 0.18
    );
    peanutDoll.root.rotation.set(0, -0.72, 0);
    root.add(canolaDoll.root, peanutDoll.root);

    const canolaCloud = new DialogueCloud(
      'canolaOilKing',
      CANOLA_OIL_KING_CONFIG.capeColor ?? '#c41e18',
      CANOLA_OIL_KING_CONFIG.scale ?? 0.92,
      8562
    );
    canolaCloud.setAutoChatter(false);
    canolaDoll.root.add(canolaCloud.sprite);

    const peanutCloud = new DialogueCloud(
      'peanutOilKing',
      PEANUT_OIL_KING_CONFIG.capeColor ?? '#c81b1a',
      PEANUT_OIL_KING_CONFIG.scale ?? 0.94,
      8563
    );
    peanutCloud.setAutoChatter(false);
    peanutDoll.root.add(peanutCloud.sprite);

    colliders.push(
      { x: hx - 1.05, z: hz + 0.18, radius: 0.48 },
      { x: hx + 1.05, z: hz + 0.18, radius: 0.48 }
    );

    palaceResidents = {
      canolaDoll,
      peanutDoll,
      canolaCloud,
      peanutCloud,
      chatTimer: 1.2,
      chatStep: 0,
    };
  }

  // Lazily created dynamic gathering props stage (chat / boardgame / tryOn / snacks)
  let gatheringStage: RabbitHomeGatheringStage | null = null;
  const combinedColliders: CircleCollider[] = [...colliders];

  const ensureGatheringStage = (): RabbitHomeGatheringStage => {
    if (!gatheringStage) {
      gatheringStage = createRabbitHomeGatheringStage(spec.accentColor, spec.roofColor);
      root.add(gatheringStage.root);
    }
    return gatheringStage;
  };

  const restSpot = new THREE.Vector3(bedX + bedW / 2 + 0.65, 0, bedZ + 0.45);
  const hobbySpot = new THREE.Vector3(hx - 0.15, 0, hz + 1.25);
  const hobbyActorSpots: RabbitHomeHobbySpot[] = customHobbySpots ?? [
    {
      pos: hobbyActorPos.clone(),
      standPos: hobbySpot.clone(),
      yaw: hobbyActorYaw,
      isSeated: hobbyIsSeated,
      anim: spec.hobbyAnim,
      actionZh: spec.hobbyActionZh,
      actionEn: spec.hobbyActionEn,
      statusZh: spec.hobbyStatusZh,
      statusEn: spec.hobbyStatusEn,
    },
  ];

  return {
    spec,
    bedBlanketStyle,
    root,
    spawnPos: new THREE.Vector3(0, 0, 2.35),
    doorPos,
    isOnExitMat(pos: THREE.Vector3) {
      return (
        Math.abs(pos.x - doorPos.x) <= doorMatW / 2 + 0.18 &&
        Math.abs(pos.z - doorPos.z) <= doorMatD / 2 + 0.18
      );
    },
    restSpot,
    getRestSleepPos(scale = 1, out = new THREE.Vector3(), slotIndex = 0) {
      const xOffset = isSharedBed ? (slotIndex === 0 ? -0.6 : 0.6) : 0;
      // Scale-aware anchor matching CottageInterior: head & ears rest on the pillow, never touching the headboard or back wall!
      return out.set(bedX + xOffset, duvetTopY + 0.27 * scale, bedHeadZ + 1.66 * scale);
    },
    hobbySpot,
    hobbyActorPos,
    hobbyActorYaw,
    hobbyIsSeated,
    hobbyActorSpots,
    roomHalfW: roomW / 2 - 0.75,
    roomHalfD: roomD / 2 - 0.75,
    colliders,
    setGatheringActivity(activity: HomeGatheringActivity | null) {
      if (activity === null && !gatheringStage) return;
      const stage = ensureGatheringStage();
      stage.setActivity(activity);
      combinedColliders.length = 0;
      combinedColliders.push(...colliders, ...stage.getActiveColliders());
    },
    getGatheringStage() {
      return gatheringStage;
    },
    getAllColliders() {
      return combinedColliders;
    },
    triggerBoardGameRoll(slotIndex: number) {
      gatheringStage?.triggerBoardGameRoll(slotIndex);
    },
    triggerGatheringAction(slotIndex = 0) {
      gatheringStage?.triggerActivityAction(slotIndex);
    },
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      if (!palaceResidents) return [];
      return [
        {
          id: 'canolaOilKing',
          name: CANOLA_OIL_KING_CONFIG.name,
          furColor: CANOLA_OIL_KING_CONFIG.furColor,
          shirtColor: CANOLA_OIL_KING_CONFIG.capeColor ?? '#c41e18',
          visible: true,
          cloud: palaceResidents.canolaCloud,
        },
        {
          id: 'peanutOilKing',
          name: PEANUT_OIL_KING_CONFIG.name,
          furColor: PEANUT_OIL_KING_CONFIG.furColor,
          shirtColor: PEANUT_OIL_KING_CONFIG.capeColor ?? '#c81b1a',
          visible: true,
          cloud: palaceResidents.peanutCloud,
        },
      ];
    },
    update(dt: number, elapsed: number, someoneSleeping: boolean, cameraPos?: THREE.Vector3) {
      gatheringStage?.update(dt, elapsed);
      if (palaceResidents) {
        palaceResidents.canolaDoll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: true,
          expression: 'happy',
        });
        palaceResidents.peanutDoll.updateAnimation({
          dt,
          elapsed: elapsed + 0.75,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: true,
          expression: 'happy',
        });
        palaceResidents.chatTimer -= dt;
        if (palaceResidents.chatTimer <= 0) {
          const script = OIL_KINGS_PALACE_CHAT[getLocale()];
          const entry = script[palaceResidents.chatStep % script.length];
          palaceResidents.chatStep = (palaceResidents.chatStep + 1) % script.length;
          if (entry.speaker === 'canola') {
            palaceResidents.canolaCloud.showTemporaryLine(entry.text, 4.6);
          } else {
            palaceResidents.peanutCloud.showTemporaryLine(entry.text, 4.6);
          }
          palaceResidents.chatTimer = 5.2;
        }
        palaceResidents.canolaCloud.update(dt, elapsed, false, 0, false, false);
        palaceResidents.peanutCloud.update(dt, elapsed, false, 0, false, false);
      }
      if (cameraPos) {
        leftWallGroup.visible = cameraPos.x >= -roomW / 2 + 1.05;
        rightWallGroup.visible = cameraPos.x <= roomW / 2 - 1.05;
        backWallGroup.visible = cameraPos.z >= -roomD / 2 + 1.05;
      } else {
        leftWallGroup.visible = true;
        rightWallGroup.visible = true;
        backWallGroup.visible = true;
      }

      if (spinDisc) {
        spinDisc.rotation.y += dt * 2.2;
      }
      if (animatedOrbiters.length > 0) {
        for (const orb of animatedOrbiters) {
          orb.rotation.y += dt * 0.75;
        }
      }
      if (festiveLights.length > 0) {
        festiveLights.forEach((m, i) => {
          m.emissiveIntensity = 0.65 + Math.sin(elapsed * 3.8 + i * 2.1) * 0.4;
        });
      }

      // Floating Zzz above bed when sleeping
      for (let i = 0; i < zzzSprites.length; i++) {
        const sp = zzzSprites[i];
        const mat = sp.material as THREE.SpriteMaterial;
        if (!someoneSleeping) {
          mat.opacity = 0;
          sp.visible = false;
          continue;
        }
        sp.visible = true;
        const cycle = (elapsed * 0.42 + i / zzzSprites.length) % 1;
        sp.position.set(
          bedX + Math.sin(elapsed * 1.4 + i * 1.7) * 0.26,
          bedTopY + 0.65 + cycle * 1.25,
          bedZ - 0.15
        );
        const s = 0.24 + cycle * 0.22;
        sp.scale.set(s, s, 1);
        mat.opacity = Math.sin(cycle * Math.PI) * 0.88;
      }
    },
  };
}

export function createRabbitHomeInteriorManager(): RabbitHomeInteriorManager {
  const root = new THREE.Group();
  const cache = new Map<string, RabbitHomeRoomInstance>();
  let activeRoom: RabbitHomeRoomInstance | null = null;

  return {
    root,
    showHome(homeOrRabbitId: string): RabbitHomeRoomInstance {
      if (activeRoom) {
        activeRoom.root.visible = false;
      }
      const spec =
        RABBIT_HOME_SPEC_BY_ID[homeOrRabbitId] ?? Object.values(RABBIT_HOME_SPEC_BY_ID)[0];
      let room = cache.get(spec.homeId);
      if (!room) {
        room = buildSingleRabbitRoom(spec);
        cache.set(spec.homeId, room);
        root.add(room.root);
      }
      room.root.visible = true;
      activeRoom = room;
      return room;
    },
    hideAll() {
      if (activeRoom) {
        activeRoom.root.visible = false;
        activeRoom = null;
      }
    },
    getActiveRoom() {
      return activeRoom;
    },
  };
}
