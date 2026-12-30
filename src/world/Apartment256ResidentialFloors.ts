import * as THREE from 'three';
import { addIndoorShadowSpotLight, createFabricMaterial } from '../config/performance';
import { FounderLeungDoll } from '../entities/FounderLeungDoll';
import { FounderWangDoll } from '../entities/FounderWangDoll';
import type { RabbitActor } from '../entities/rabbitFamily';
import { getLocale } from '../i18n/translations';
import { getBedDuvetTexture, type SleepBlanketStyle } from '../textures/bedBlanketTextures';
import type { LobbyDialogueCloudEntry } from './Apartment256LobbyInterior';
import type { CircleCollider } from './CottageVillage';

export type Apartment256ResidentialFloorId = 'floor5' | 'floor4' | 'floor3';

export interface Apartment256ResidentialFloorInterior {
  floorId: Apartment256ResidentialFloorId;
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  elevatorSpot: THREE.Vector3;
  sofaSpot: THREE.Vector3;
  sofaSeatSurface: THREE.Vector3;
  sofaSeatYaw: number;
  bedSpot: THREE.Vector3;
  bedBlanketStyle: SleepBlanketStyle;
  getBedSleepPos: (scale?: number, out?: THREE.Vector3) => THREE.Vector3;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  onEnter: (excludeRabbitId: string, rabbits: readonly RabbitActor[]) => void;
  onLeave: () => void;
  getDialogueClouds: () => LobbyDialogueCloudEntry[];
  update: (dt: number, elapsed: number, playerSleeping: boolean, cameraPos?: THREE.Vector3) => void;
}

interface BorrowedResident {
  actor: RabbitActor;
  pos: THREE.Vector3;
  rot: THREE.Euler;
  visible: boolean;
}

interface ActiveResidentSeat {
  actor: RabbitActor;
  lineTimer: number;
  lineIndex: number;
}

function isBorrowableResident(actor: RabbitActor, excludeRabbitId: string): boolean {
  return (
    actor.doll.config.id !== excludeRabbitId &&
    !actor.isNpcDriving &&
    !actor.isNpcBiking &&
    !actor.isOnBus &&
    !actor.isOnOutdoorRide
  );
}

function createWoodPlankTexture(baseHex: string, grainHex: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.035)';
    ctx.fillRect(0, r * rowH, size, rowH);
    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 2;
    ctx.strokeRect(0, r * rowH, size, rowH);
    ctx.strokeStyle = 'rgba(0,0,0,0.05)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 4; g++) {
      const y = r * rowH + 8 + g * 14;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + Math.sin(r + g) * 2.5);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.8);
  return tex;
}

function buildResidentialElevatorBay(
  parent: THREE.Group,
  roomW: number,
  floorLabel: string,
  zPos = 0.8
): THREE.Vector3 {
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d8b464',
    metalness: 0.72,
    roughness: 0.25,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#cfd4dc',
    metalness: 0.68,
    roughness: 0.28,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#2a2e35',
    metalness: 0.55,
    roughness: 0.35,
  });

  const elevGroup = new THREE.Group();
  elevGroup.position.set(-roomW / 2 + 0.18, 0, zPos);
  elevGroup.rotation.y = Math.PI / 2;
  parent.add(elevGroup);

  const surround = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.6, 0.14), brassMat);
  surround.position.set(0, 1.3, 0);
  elevGroup.add(surround);

  for (const dx of [-0.49, 0.49]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.94, 2.38, 0.08), steelMat);
    door.position.set(dx, 1.19, 0.06);
    elevGroup.add(door);
  }
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.38, 0.09), darkMetalMat);
  seam.position.set(0, 1.19, 0.065);
  elevGroup.add(seam);

  const indCanvas = document.createElement('canvas');
  indCanvas.width = 128;
  indCanvas.height = 64;
  const ctx = indCanvas.getContext('2d')!;
  ctx.fillStyle = '#191d24';
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = '#d8b464';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 122, 58);
  ctx.fillStyle = '#ffe29a';
  ctx.font = 'bold 34px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(floorLabel, 64, 34);
  const indTex = new THREE.CanvasTexture(indCanvas);
  indTex.colorSpace = THREE.SRGBColorSpace;

  const indPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.22, 0.06),
    new THREE.MeshStandardMaterial({
      map: indTex,
      emissive: new THREE.Color('#ffda88'),
      emissiveMap: indTex,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    })
  );
  indPanel.position.set(0, 2.82, 0.05);
  elevGroup.add(indPanel);

  const callPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.04), brassMat);
  callPlate.position.set(1.26, 1.15, 0.04);
  const callBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12),
    new THREE.MeshStandardMaterial({
      color: '#fff6d8',
      emissive: '#ffd27a',
      emissiveIntensity: 1.1,
    })
  );
  callBtn.rotation.x = Math.PI / 2;
  callBtn.position.set(1.26, 1.15, 0.065);
  elevGroup.add(callPlate, callBtn);

  return new THREE.Vector3(-roomW / 2 + 1.35, 0, zPos);
}

function createTvScreenTexture(theme: 'skyview' | 'japandi' | 'nordic'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d')!;

  if (theme === 'skyview') {
    const grad = ctx.createLinearGradient(0, 0, 512, 288);
    grad.addColorStop(0, '#16253b');
    grad.addColorStop(0.55, '#3b5882');
    grad.addColorStop(1, '#e89c6a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 288);
    // Evening skyline silhouette
    ctx.fillStyle = 'rgba(18, 26, 40, 0.78)';
    const heights = [75, 120, 95, 145, 110, 165, 90, 130, 85, 105];
    heights.forEach((h, i) => ctx.fillRect(16 + i * 48, 260 - h, 38, h));
    ctx.fillStyle = '#ffe599';
    ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
    ctx.fillText('256 RESIDENCE · 5/F SKYVIEW TV', 24, 46);
    ctx.fillStyle = '#a8e6ff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('NOW PLAYING: RABBIT KINGDOM SUNSET LIVE 🌅', 24, 78);
  } else if (theme === 'japandi') {
    const grad = ctx.createLinearGradient(0, 0, 0, 288);
    grad.addColorStop(0, '#2e3b34');
    grad.addColorStop(1, '#4c6152');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 288);
    // Cozy lo-fi moon & tea steam illustration
    ctx.fillStyle = '#fff1c1';
    ctx.beginPath();
    ctx.arc(385, 95, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8dfd0';
    ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
    ctx.fillText('🍵 LO-FI BUNNY RADIO · 4/F', 28, 56);
    ctx.fillStyle = '#b9decb';
    ctx.font = '19px sans-serif';
    ctx.fillText('Chill Matcha Beats to Nap & Read To ♫', 28, 92);
    // Sound equalizer bars
    for (let i = 0; i < 16; i++) {
      const h = 22 + ((i * 29) % 72);
      ctx.fillStyle = i % 2 === 0 ? '#a8d5ba' : '#f4d58d';
      ctx.fillRect(32 + i * 28, 248 - h, 16, h);
    }
  } else {
    // Nordic console pixel bunny platformer screen
    const grad = ctx.createLinearGradient(0, 0, 0, 288);
    grad.addColorStop(0, '#72b8eb');
    grad.addColorStop(0.75, '#c9ecff');
    grad.addColorStop(0.76, '#76bd6a');
    grad.addColorStop(1, '#589c4e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 288);
    ctx.fillStyle = '#243042';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('SUPER BUNNY HOP · SCORE 02560', 26, 38);
    // Pixel blocks & golden carrot coin
    ctx.fillStyle = '#e89643';
    ctx.fillRect(140, 145, 76, 26);
    ctx.fillRect(285, 112, 92, 26);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.arc(330, 86, 16, 0, Math.PI * 2);
    ctx.fill();
    // Little white pixel bunny
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(162, 108, 28, 36);
    ctx.fillRect(164, 88, 9, 22);
    ctx.fillRect(178, 88, 9, 22);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWindowViewTexture(variant: 'skyview' | 'japandi' | 'nordic'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (variant === 'skyview') {
    grad.addColorStop(0, '#6db6f2');
    grad.addColorStop(0.55, '#d5ecff');
    grad.addColorStop(0.76, '#ffe9c4');
    grad.addColorStop(1, '#79b87a');
  } else if (variant === 'japandi') {
    grad.addColorStop(0, '#8ecbf5');
    grad.addColorStop(0.65, '#e8f5ff');
    grad.addColorStop(0.66, '#8fc47d');
    grad.addColorStop(1, '#689e5a');
  } else {
    grad.addColorStop(0, '#9bd4fa');
    grad.addColorStop(0.6, '#eaf7ff');
    grad.addColorStop(0.62, '#95cf84');
    grad.addColorStop(1, '#71ab62');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  // Soft clouds
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  for (const [cx, cy, r] of [
    [110, 68, 28],
    [140, 62, 34],
    [172, 70, 24],
    [350, 82, 26],
    [382, 76, 32],
    [412, 84, 22],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallAcUnit(tempText: string): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.34, 0.24),
    new THREE.MeshStandardMaterial({ color: '#f7f8fa', roughness: 0.42 })
  );
  const vent = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.06, 0.04),
    new THREE.MeshStandardMaterial({ color: '#cfd5dd', roughness: 0.6 })
  );
  vent.position.set(0, -0.1, 0.115);

  const ledCanvas = document.createElement('canvas');
  ledCanvas.width = 96;
  ledCanvas.height = 48;
  const ctx = ledCanvas.getContext('2d')!;
  ctx.fillStyle = '#182028';
  ctx.fillRect(0, 0, 96, 48);
  ctx.fillStyle = '#7dffb2';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tempText, 48, 25);
  const ledTex = new THREE.CanvasTexture(ledCanvas);
  ledTex.colorSpace = THREE.SRGBColorSpace;

  const led = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.11),
    new THREE.MeshStandardMaterial({
      map: ledTex,
      emissiveMap: ledTex,
      emissive: new THREE.Color('#7dffb2'),
      emissiveIntensity: 0.9,
    })
  );
  led.position.set(0.36, 0.03, 0.123);
  g.add(body, vent, led);
  return g;
}

function createZzzSprite(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '800 68px "Nunito", "Segoe UI", sans-serif';
  ctx.fillStyle = '#fff9f0';
  ctx.strokeStyle = '#6c7b96';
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
  const sp = new THREE.Sprite(mat);
  sp.raycast = () => {};
  return sp;
}

function addPottedMonstera(parent: THREE.Group, x: number, z: number, potHex: string): void {
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.38, 14),
    new THREE.MeshStandardMaterial({ color: potHex, roughness: 0.72 })
  );
  pot.position.set(x, 0.19, z);
  pot.castShadow = true;
  parent.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: '#3f7d4d', roughness: 0.68 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.45, 6), leafMat);
    stem.position.set(x + Math.cos(a) * 0.12, 0.56, z + Math.sin(a) * 0.12);
    stem.rotation.z = -Math.cos(a) * 0.36;
    stem.rotation.x = Math.sin(a) * 0.36;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), leafMat);
    leaf.scale.set(0.75, 1.35, 0.18);
    leaf.position.set(
      x + Math.cos(a) * 0.28,
      0.74 + (i % 2) * 0.16,
      z + Math.sin(a) * 0.28
    );
    leaf.rotation.y = -a + Math.PI / 2;
    leaf.rotation.x = 0.55;
    parent.add(stem, leaf);
  }
}

interface ResidentialFloorBlueprint {
  floorId: Apartment256ResidentialFloorId;
  floorNumber: string;
  theme: 'skyview' | 'japandi' | 'nordic';
  floorWoodBase: string;
  floorWoodGrain: string;
  wallColor: string;
  accentWallColor: string;
  trimWoodColor: string;
  sofaColor: string;
  sofaAccentColor: string;
  rugColor: string;
  rugBorderColor: string;
  fridgeColor: string;
  acTemp: string;
  bedBlanketStyle: SleepBlanketStyle;
  useFounders?: boolean;
  hasWashingMachine?: boolean;
  hasSecondDaybed?: boolean;
  residentCandidateIds: string[];
  residentLines: Record<'zh-TW' | 'en', string[]>;
}

const FOUNDER_FLOOR5_DUETS: Record<'zh-TW' | 'en', Array<[string, string]>> = {
  'zh-TW': [
    [
      '老婆，256 五樓呢間景觀單位好舒服呀！開 24 度冷氣吹住睇風景正到爆～ ❄️🏙️',
      '係呀～最方便係肚餓撳架𨋢上六樓食桂花樓炒飯，或者上十樓食壽司！🍜🍣',
    ],
    [
      '一陣落 G/F 大堂搵皓皓兔拎包裹，順便睇下哥哥兔有冇又欺負細佬～ 📦🔔',
      '哈哈記得買杯 8/F 楊枝甘露上嚟做宵夜呀老公！🍮💛',
    ],
    [
      '唔使講，256 五樓套房張大床真係軟綿綿，今晚睇完電視早啲休息啦～ 🛏️✨',
      '好呀！有你陪住，住邊層都係最幸福嘅家 💕🏡',
    ],
  ],
  en: [
    [
      'Babe, this 5/F Skyview apartment in 256 is pure bliss—24°C AC and panoramic views! ❄️🏙️',
      'Right?! And whenever we’re hungry, 6/F Keikarou and 10/F Sushi are one lift ride away! 🍜🍣',
    ],
    [
      'Let’s pop down to G/F later to grab our parcels from HaoHao at reception~ 📦🔔',
      'Ooh and bring back mango pomelo sago from 8/F on the way up! 🍮💛',
    ],
    [
      'This 5/F suite bed is cloud-level cozy—let’s finish this show and turn in early~ 🛏️✨',
      'With you here, every floor of 256 Residence feels like home 💕🏡',
    ],
  ],
};

function buildResidentialApartmentFloor(
  bp: ResidentialFloorBlueprint
): Apartment256ResidentialFloorInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 12.4;
  const roomD = 9.4;
  const roomH = 4.0;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  const floorMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture(bp.floorWoodBase, bp.floorWoodGrain),
    roughness: 0.65,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: bp.wallColor, roughness: 0.88 });
  const accentWallMat = new THREE.MeshStandardMaterial({ color: bp.accentWallColor, roughness: 0.85 });
  const trimWoodMat = new THREE.MeshStandardMaterial({ color: bp.trimWoodColor, roughness: 0.58 });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#292d35',
    metalness: 0.55,
    roughness: 0.35,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e3be68',
    metalness: 0.6,
    roughness: 0.28,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#fbfaf6', roughness: 0.78 });
  const sofaMat = createFabricMaterial({ color: bp.sofaColor, roughness: 0.9, sheen: 0.25 });
  const sofaAccentMat = createFabricMaterial({ color: bp.sofaAccentColor, roughness: 0.88 });
  const bedDuvetMat = createFabricMaterial({
    map: getBedDuvetTexture(bp.bedBlanketStyle),
    roughness: 0.86,
    sheen: 0.32,
  });

  // Floor & Ceiling
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.2, 0.16, roomD + 0.2),
    whiteMat
  );
  ceiling.position.y = roomH + 0.08;
  ceilingGroup.add(ceiling);

  // Walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), accentWallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWallGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), wallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), wallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWallGroup.add(rightWall);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), wallMat);
  frontWall.position.set(0, roomH / 2, roomD / 2);
  frontWallGroup.add(frontWall);

  // Baseboards
  const backBase = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.18, 0.06), trimWoodMat);
  backBase.position.set(0, 0.09, -roomD / 2 + 0.12);
  backWallGroup.add(backBase);

  // Brushed-bronze 256 Elevator Bay on left wall
  const elevatorSpot = buildResidentialElevatorBay(leftWallGroup, roomW, bp.floorNumber, 0.9);

  // Entryway shoe bench & slippers near elevator (back-left near door)
  const shoeCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 1.45), trimWoodMat);
  shoeCabinet.position.set(-roomW / 2 + 0.36, 0.36, -2.25);
  shoeCabinet.castShadow = true;
  leftWallGroup.add(shoeCabinet);

  // Panoramic sunlit window on the back-left / center living wall
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.25, 0.12), darkMetalMat);
  winFrame.position.set(-1.35, 2.1, -roomD / 2 + 0.14);
  const winViewTex = createWindowViewTexture(bp.theme);
  const winPane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.98, 2.04),
    new THREE.MeshStandardMaterial({
      map: winViewTex,
      emissiveMap: winViewTex,
      emissive: new THREE.Color('#fff7e4'),
      emissiveIntensity: 0.45,
      roughness: 0.18,
    })
  );
  winPane.position.set(-1.35, 2.1, -roomD / 2 + 0.21);
  // Curtain drapes flanking window
  for (const sx of [-2.18, 2.18]) {
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.55, 0.14), sofaAccentMat);
    drape.position.set(-1.35 + sx, 2.05, -roomD / 2 + 0.24);
    backWallGroup.add(drape);
  }
  backWallGroup.add(winFrame, winPane);

  // Classic HK Apartment Wall-Mounted Split AC Unit (冷氣機!) on the back-right wall
  const acUnit = createWallAcUnit(bp.acTemp);
  acUnit.position.set(3.55, 3.25, -roomD / 2 + 0.24);
  backWallGroup.add(acUnit);

  // =========================================================================
  // ZONE 1: LIVING ROOM (Left-Center: Rug, Plush Sofa, Coffee Table & Smart TV!)
  // =========================================================================
  const livingX = -1.25;
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.024, 3.3),
    createFabricMaterial({ color: bp.rugColor, roughness: 0.94 })
  );
  rug.position.set(livingX, 0.012, -0.55);
  rug.receiveShadow = true;
  const rugBorder = new THREE.Mesh(
    new THREE.BoxGeometry(4.32, 0.016, 3.42),
    createFabricMaterial({ color: bp.rugBorderColor, roughness: 0.94 })
  );
  rugBorder.position.set(livingX, 0.008, -0.55);
  root.add(rugBorder, rug);

  // Plush 3-seater apartment sofa facing +Z (toward TV console)
  const sofaZ = -2.25;
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(livingX, 0, sofaZ);
  root.add(sofaGroup);

  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.34, 1.05), sofaMat);
  sofaBase.position.y = 0.22;
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  const sofaCushion = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.16, 0.88), sofaMat);
  sofaCushion.position.set(0, 0.42, 0.04); // seat top surface = 0.50!
  sofaCushion.castShadow = true;
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.72, 0.24), sofaMat);
  sofaBack.position.set(0, 0.74, -0.4);
  sofaBack.castShadow = true;
  for (const ax of [-1.52, 1.52]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 1.05), sofaMat);
    arm.position.set(ax, 0.44, 0);
    arm.castShadow = true;
    sofaGroup.add(arm);
  }
  for (const px of [-1.1, 1.1]) {
    const throwPillow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.18), sofaAccentMat);
    throwPillow.position.set(px, 0.66, -0.2);
    throwPillow.rotation.z = px > 0 ? -0.14 : 0.14;
    sofaGroup.add(throwPillow);
  }
  sofaGroup.add(sofaBase, sofaCushion, sofaBack);

  // Coffee table in front of sofa with ceramic cups & magazine
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 0.78), trimWoodMat);
  coffeeTable.position.set(livingX, 0.4, -0.78);
  coffeeTable.castShadow = true;
  root.add(coffeeTable);
  for (const lx of [-0.68, 0.68]) {
    for (const lz of [-0.28, 0.28]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.02, 0.38, 8), darkMetalMat);
      leg.position.set(livingX + lx, 0.19, -0.78 + lz);
      root.add(leg);
    }
  }
  const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.04, 0.24),
    new THREE.MeshStandardMaterial({ color: bp.sofaAccentColor, roughness: 0.7 })
  );
  book.position.set(livingX - 0.32, 0.46, -0.76);
  book.rotation.y = 0.22;
  const mug1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.11, 12), whiteMat);
  mug1.position.set(livingX + 0.25, 0.495, -0.82);
  const mug2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.11, 12), goldMat);
  mug2.position.set(livingX + 0.45, 0.495, -0.7);
  root.add(book, mug1, mug2);

  // Low TV Console + Glowing 65" Widescreen Smart TV facing -Z (toward the sofa!)
  const tvZ = 1.65;
  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.5, 0.55), trimWoodMat);
  tvConsole.position.set(livingX, 0.25, tvZ);
  tvConsole.castShadow = true;
  root.add(tvConsole);

  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.24), darkMetalMat);
  tvStand.position.set(livingX, 0.56, tvZ);
  const tvBezel = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.1, 0.07), darkMetalMat);
  tvBezel.position.set(livingX, 1.18, tvZ);
  tvBezel.castShadow = true;
  const tvTex = createTvScreenTexture(bp.theme);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.86, 1.0),
    new THREE.MeshStandardMaterial({
      map: tvTex,
      emissiveMap: tvTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.58,
      roughness: 0.18,
    })
  );
  tvScreen.rotation.y = Math.PI; // face -Z toward sofa!
  tvScreen.position.set(livingX, 1.18, tvZ - 0.04);
  root.add(tvStand, tvBezel, tvScreen);

  // Warm standing floor lamp beside sofa
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.75, 8), goldMat);
  lampPole.position.set(livingX - 1.98, 0.88, sofaZ + 0.15);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 0.34, 14),
    new THREE.MeshStandardMaterial({
      color: '#fff6de',
      emissive: '#ffdf9a',
      emissiveIntensity: 0.72,
      roughness: 0.65,
    })
  );
  lampShade.position.set(livingX - 1.98, 1.78, sofaZ + 0.15);
  root.add(lampPole, lampShade);

  // =========================================================================
  // SLATTED TIMBER PRIVACY SCREEN separating Living Room & Bedroom Suite!
  // =========================================================================
  for (let i = 0; i < 8; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.75, 0.08), trimWoodMat);
    slat.position.set(1.55, 1.38, -4.1 + i * 0.36);
    slat.castShadow = true;
    root.add(slat);
  }

  // =========================================================================
  // ZONE 2: BEDROOM SUITE (Back-Right: Cozy Platform Bed, Nightstand, Wardrobe!)
  // =========================================================================
  const bedX = 3.85;
  const bedZ = -2.45;
  const bedW = 2.35;
  const bedL = 2.65;
  const bedTopY = 0.54;
  const duvetTopY = bedTopY + 0.11;
  const bedHeadZ = bedZ - bedL / 2 + 0.56;

  const bedGroup = new THREE.Group();
  bedGroup.position.set(bedX, 0, bedZ);
  root.add(bedGroup);

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.14, 0.32, bedL + 0.14), trimWoodMat);
  bedFrame.position.y = 0.18;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.18, 1.25, 0.14), trimWoodMat);
  headboard.position.set(0, 0.68, -bedL / 2 - 0.02);
  headboard.castShadow = true;
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.24, bedL), whiteMat);
  mattress.position.y = 0.42;
  mattress.receiveShadow = true;
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.04, 0.13, bedL * 0.72), bedDuvetMat);
  duvet.position.set(0, bedTopY + 0.045, bedL * 0.14);
  duvet.castShadow = true;
  bedGroup.add(bedFrame, headboard, mattress, duvet);

  for (const px of [-0.55, 0.55]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.48), whiteMat);
    pillow.position.set(px, bedTopY + 0.06, -bedL / 2 + 0.42);
    pillow.rotation.x = 0.1;
    bedGroup.add(pillow);
  }

  // Nightstand + glowing bedside lamp
  const nsX = bedX - bedW / 2 - 0.48;
  const nsZ = bedZ - bedL / 2 + 0.36;
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.52), trimWoodMat);
  nightstand.position.set(nsX, 0.26, nsZ);
  nightstand.castShadow = true;
  const nsLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10),
    new THREE.MeshStandardMaterial({
      color: '#fff6da',
      emissive: '#ffd580',
      emissiveIntensity: 0.95,
    })
  );
  nsLamp.position.set(nsX, 0.66, nsZ);
  root.add(nightstand, nsLamp);

  // Sleek wardrobe against right wall beside bedroom
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.35, 1.95), trimWoodMat);
  wardrobe.position.set(roomW / 2 - 0.44, 1.18, -0.15);
  wardrobe.castShadow = true;
  for (const dz of [-0.45, 0.45]) {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.04), goldMat);
    handle.position.set(roomW / 2 - 0.77, 1.2, -0.15 + dz);
    rightWallGroup.add(handle);
  }
  rightWallGroup.add(wardrobe);

  // Floating Zzz sprites above bed when player sleeps
  const zzzSprites = [createZzzSprite(), createZzzSprite(), createZzzSprite()];
  zzzSprites.forEach((s) => root.add(s));

  // =========================================================================
  // ZONE 3: KITCHENETTE, FRIDGE & DINING / CO-LIVING NOOK (Front-Right!)
  // =========================================================================
  const kitX = 3.15;
  const kitZ = 2.65;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.86, 0.78), trimWoodMat);
  counter.position.set(kitX, 0.43, kitZ);
  counter.castShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.06, 0.84), whiteMat);
  counterTop.position.set(kitX, 0.89, kitZ);
  root.add(counter, counterTop);

  // Coffee machine / kettle + fruit bowl on counter
  const coffeeMachine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.3), darkMetalMat);
  coffeeMachine.position.set(kitX - 0.75, 1.11, kitZ);
  const fruitBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.1, 14), goldMat);
  fruitBowl.position.set(kitX + 0.15, 0.97, kitZ);
  const fruitColors = ['#e84a5f', '#ffbe3b', '#76c86b'];
  fruitColors.forEach((col, i) => {
    const f = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 8),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 })
    );
    f.position.set(kitX + 0.08 + i * 0.075, 1.04, kitZ + (i % 2 === 0 ? 0.03 : -0.04));
    root.add(f);
  });
  root.add(coffeeMachine, fruitBowl);

  // Retro / Modern Refrigerator right beside the kitchenette
  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 1.92, 0.82),
    new THREE.MeshStandardMaterial({ color: bp.fridgeColor, roughness: 0.34, metalness: 0.25 })
  );
  fridge.position.set(kitX + 1.85, 0.96, kitZ);
  fridge.castShadow = true;
  const fridgeSeam = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.025, 0.84), darkMetalMat);
  fridgeSeam.position.set(kitX + 1.85, 1.28, kitZ);
  const fridgeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.05), goldMat);
  fridgeHandle.position.set(kitX + 1.52, 1.55, kitZ - 0.43);
  root.add(fridge, fridgeSeam, fridgeHandle);

  // Optional washing machine (3/F co-living flat touch!)
  if (bp.hasWashingMachine) {
    const washer = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.72), whiteMat);
    washer.position.set(kitX - 1.85, 0.44, kitZ);
    washer.castShadow = true;
    const drumGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: '#8ab4d6', roughness: 0.18, metalness: 0.35 })
    );
    drumGlass.rotation.x = Math.PI / 2;
    drumGlass.position.set(kitX - 1.85, 0.42, kitZ - 0.37);
    const drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.028, 8, 18), darkMetalMat);
    drumRing.position.set(kitX - 1.85, 0.42, kitZ - 0.38);
    root.add(washer, drumGlass, drumRing);
  }

  // Optional cozy dining stool at breakfast counter (for a resident bunny!)
  const barStool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.48, 14), sofaAccentMat);
  barStool.position.set(kitX + 0.15, 0.24, kitZ - 0.85);
  barStool.castShadow = true;
  root.add(barStool);

  // Potted monstera plant in sunny corner
  addPottedMonstera(root, -4.45, -3.55, bp.sofaAccentColor);

  // Warm cozy apartment lighting
  root.add(new THREE.HemisphereLight('#fffdf6', '#cbb69d', 1.12));
  addIndoorShadowSpotLight(root, '#ffefcf', 2.4, 16, 1.35, [0.4, 3.7, -0.4], [0.4, 0.3, -0.4]);

  // =========================================================================
  // LIVE RESIDENTS (5/F: Founders Wang & Leung! 4/F & 3/F: Village Bunny Residents!)
  // =========================================================================
  const wangResident = bp.useFounders ? new FounderWangDoll() : null;
  const leungResident = bp.useFounders ? new FounderLeungDoll() : null;
  if (wangResident && leungResident) {
    // Seated flush on 0.50-high sofa cushion (Wang 0.50 - 0.43 = 0.07, Leung 0.50 - 0.36 = 0.14)
    wangResident.root.position.set(livingX - 0.85, 0.07, sofaZ + 0.08);
    wangResident.root.rotation.set(0, 0.16, 0);
    leungResident.root.position.set(livingX + 0.85, 0.14, sofaZ + 0.08);
    leungResident.root.rotation.set(0, -0.16, 0);
    root.add(wangResident.root, leungResident.root);
  }
  let founderTimer = 1.6;
  let founderStep = 0;
  let pendingLeungText = '';
  let pendingLeungTimer = 0;

  const borrowed: BorrowedResident[] = [];
  const activeResidents: ActiveResidentSeat[] = [];

  const residentSlots = [
    { x: livingX - 0.92, y: 0.5, z: sofaZ + 0.06, yaw: 0.2 },
    { x: kitX + 0.15, y: 0.48, z: kitZ - 0.85, yaw: 0 },
  ];

  const colliders: CircleCollider[] = [
    { x: livingX - 0.9, z: sofaZ, radius: 0.82 },
    { x: livingX + 0.9, z: sofaZ, radius: 0.82 },
    { x: livingX, z: -0.78, radius: 0.72 },
    { x: livingX - 0.65, z: tvZ, radius: 0.62 },
    { x: livingX + 0.65, z: tvZ, radius: 0.62 },
    { x: bedX, z: bedZ, radius: 1.48 },
    { x: nsX, z: nsZ, radius: 0.42 },
    { x: kitX - 0.65, z: kitZ, radius: 0.72 },
    { x: kitX + 0.65, z: kitZ, radius: 0.72 },
    { x: kitX + 1.85, z: kitZ, radius: 0.64 },
    { x: -4.45, z: -3.55, radius: 0.46 },
    { x: 1.55, z: -3.0, radius: 0.45 },
    { x: 1.55, z: -2.0, radius: 0.45 },
  ];
  if (bp.hasWashingMachine) {
    colliders.push({ x: kitX - 1.85, z: kitZ, radius: 0.58 });
  }

  return {
    floorId: bp.floorId,
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.9),
    elevatorSpot,
    sofaSpot: new THREE.Vector3(livingX + 0.15, 0, sofaZ + 1.25),
    sofaSeatSurface: new THREE.Vector3(livingX + 0.05, 0.5, sofaZ + 0.06),
    sofaSeatYaw: 0,
    bedSpot: new THREE.Vector3(bedX - 0.15, 0, bedZ + bedL / 2 + 0.72),
    bedBlanketStyle: bp.bedBlanketStyle,
    getBedSleepPos(scale = 1, out = new THREE.Vector3()) {
      return out.set(bedX, duvetTopY + 0.27 * scale, bedHeadZ + 1.66 * scale);
    },
    roomHalfW: roomW / 2 - 0.68,
    roomHalfD: roomD / 2 - 0.68,
    colliders,
    onEnter(excludeRabbitId: string, rabbits: readonly RabbitActor[]) {
      founderTimer = 1.6;
      pendingLeungText = '';
      pendingLeungTimer = 0;

      if (bp.useFounders) return;

      // Borrow 2 friendly rabbit residents for this apartment floor!
      borrowed.length = 0;
      activeResidents.length = 0;
      const pool = bp.residentCandidateIds
        .map((id) => rabbits.find((r) => r.doll.config.id === id))
        .filter((r): r is RabbitActor => Boolean(r && isBorrowableResident(r, excludeRabbitId)));
      // Shuffle lightly
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const chosen = pool.slice(0, residentSlots.length);
      chosen.forEach((actor, idx) => {
        const slot = residentSlots[idx];
        borrowed.push({
          actor,
          pos: actor.doll.root.position.clone(),
          rot: actor.doll.root.rotation.clone(),
          visible: actor.doll.root.visible,
        });
        actor.doll.setSelected(false);
        actor.doll.root.visible = true;
        actor.doll.root.position.set(
          slot.x,
          slot.y - actor.doll.getSeatedRootOffset(),
          slot.z
        );
        actor.doll.root.rotation.set(0, slot.yaw, 0);
        activeResidents.push({
          actor,
          lineTimer: 1.4 + idx * 3.1,
          lineIndex: (idx * 2 + Math.floor(Math.random() * 4)) % bp.residentLines['zh-TW'].length,
        });
      });
    },
    onLeave() {
      for (const b of borrowed) {
        b.actor.doll.root.position.copy(b.pos);
        b.actor.doll.root.rotation.copy(b.rot);
        b.actor.doll.root.visible = b.visible;
      }
      borrowed.length = 0;
      activeResidents.length = 0;
    },
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      const entries: LobbyDialogueCloudEntry[] = [];
      if (wangResident && leungResident) {
        entries.push(
          {
            id: 'founderWang',
            name: '王柏然',
            furColor: '#f2d3b3',
            shirtColor: '#2d475e',
            visible: true,
            cloud: wangResident.dialogueCloud,
          },
          {
            id: 'founderLeung',
            name: '梁敏嬋',
            furColor: '#f5d9c2',
            shirtColor: '#d47c8e',
            visible: true,
            cloud: leungResident.dialogueCloud,
          }
        );
      }
      for (const res of activeResidents) {
        entries.push({
          id: res.actor.doll.config.id,
          name: res.actor.doll.config.name,
          furColor: res.actor.doll.config.furColor,
          shirtColor: res.actor.doll.config.shirtColor,
          visible: true,
          cloud: res.actor.dialogueCloud,
        });
      }
      return entries;
    },
    update(dt: number, elapsed: number, playerSleeping: boolean, cameraPos?: THREE.Vector3) {
      if (cameraPos) {
        leftWallGroup.visible = cameraPos.x >= -roomW / 2 + 1.0;
        rightWallGroup.visible = cameraPos.x <= roomW / 2 - 1.0;
        backWallGroup.visible = cameraPos.z >= -roomD / 2 + 1.0;
        frontWallGroup.visible = cameraPos.z <= roomD / 2 - 1.0;
        ceilingGroup.visible = cameraPos.y <= roomH - 0.25;
      } else {
        leftWallGroup.visible = true;
        rightWallGroup.visible = true;
        backWallGroup.visible = true;
        frontWallGroup.visible = false;
        ceilingGroup.visible = true;
      }

      const loc = getLocale();

      if (wangResident && leungResident) {
        wangResident.update({ dt, elapsed, pose: 'diningEat' });
        leungResident.update({ dt, elapsed, pose: 'boatSit' });
        founderTimer -= dt;
        if (founderTimer <= 0) {
          const duets = FOUNDER_FLOOR5_DUETS[loc];
          const [wangLine, leungLine] = duets[founderStep % duets.length];
          founderStep = (founderStep + 1) % duets.length;
          wangResident.dialogueCloud.showTemporaryLine(wangLine, 4.8);
          pendingLeungText = leungLine;
          pendingLeungTimer = 2.5;
          founderTimer = 9.4;
        }
        if (pendingLeungTimer > 0) {
          pendingLeungTimer -= dt;
          if (pendingLeungTimer <= 0 && pendingLeungText) {
            leungResident.dialogueCloud.showTemporaryLine(pendingLeungText, 4.8);
            pendingLeungText = '';
          }
        }
        wangResident.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        leungResident.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }

      for (const res of activeResidents) {
        res.actor.doll.updateAnimation({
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
        res.lineTimer -= dt;
        if (res.lineTimer <= 0) {
          const pool = bp.residentLines[loc];
          const line = pool[res.lineIndex % pool.length];
          res.lineIndex = (res.lineIndex + 1) % pool.length;
          res.actor.dialogueCloud.showTemporaryLine(line, 4.6);
          res.lineTimer = 6.2 + Math.random() * 2.4;
        }
        res.actor.dialogueCloud.deferRandomLine(2.5, true);
        res.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }

      // Floating Zzz sprites above bed when player sleeps
      for (let i = 0; i < zzzSprites.length; i++) {
        const sp = zzzSprites[i];
        const mat = sp.material as THREE.SpriteMaterial;
        if (!playerSleeping) {
          mat.opacity = 0;
          sp.visible = false;
          continue;
        }
        sp.visible = true;
        const cycle = (elapsed * 0.42 + i / zzzSprites.length) % 1;
        sp.position.set(
          bedX + Math.sin(elapsed * 1.4 + i * 1.7) * 0.25,
          bedTopY + 0.65 + cycle * 1.25,
          bedZ - 0.1
        );
        const s = 0.24 + cycle * 0.22;
        sp.scale.set(s, s, 1);
        mat.opacity = Math.sin(cycle * Math.PI) * 0.88;
      }
    },
  };
}

export function buildApartment256Floor5Interior(): Apartment256ResidentialFloorInterior {
  return buildResidentialApartmentFloor({
    floorId: 'floor5',
    floorNumber: '5',
    theme: 'skyview',
    floorWoodBase: '#c6a582',
    floorWoodGrain: '#a17f5a',
    wallColor: '#f5f2eb',
    accentWallColor: '#e4e9ef',
    trimWoodColor: '#7a593f',
    sofaColor: '#3a495c',
    sofaAccentColor: '#d9b56c',
    rugColor: '#e5dfd2',
    rugBorderColor: '#3a495c',
    fridgeColor: '#d6dce3',
    acTemp: '24°C',
    bedBlanketStyle: {
      baseColor: '#2d475e',
      accentColor: '#f4d58d',
      pattern: 'quilted',
      cuffColor: '#fffaf2',
    },
    useFounders: true,
    residentCandidateIds: [],
    residentLines: { 'zh-TW': [], en: [] },
  });
}

export function buildApartment256Floor4Interior(): Apartment256ResidentialFloorInterior {
  return buildResidentialApartmentFloor({
    floorId: 'floor4',
    floorNumber: '4',
    theme: 'japandi',
    floorWoodBase: '#d8be98',
    floorWoodGrain: '#ba9a6f',
    wallColor: '#f8f5ec',
    accentWallColor: '#edf1e9',
    trimWoodColor: '#a8835a',
    sofaColor: '#e3dacb',
    sofaAccentColor: '#7aa686',
    rugColor: '#dfe7dc',
    rugBorderColor: '#7aa686',
    fridgeColor: '#f4efe2',
    acTemp: '25°C',
    bedBlanketStyle: {
      baseColor: '#7aa686',
      accentColor: '#f6f2e8',
      pattern: 'gingham',
      cuffColor: '#fffaf2',
    },
    residentCandidateIds: ['clover', 'plum', 'maple', 'shaggy', 'velvet', 'aiba'],
    residentLines: {
      'zh-TW': [
        '256 四樓呢間日系無印單位好治癒，坐喺梳化聽住 Lo-Fi 飲抹茶一流～ 🍵🌿',
        '住喺 256 最爽係樓上就係火鍋、甜品同日式餐廳，落𨋢就有皓皓幫手收包裹！📦✨',
        '冷氣較 25 度啱啱好，呢張木床午睡舒服到唔想出門呀～ 🛏️☁️',
        '聽聞五樓係創村大佬佢哋間景觀套房，三樓仲有一班兔仔合租打機！🎮🏢',
      ],
      en: [
        'This 4/F Japandi flat in 256 is pure serenity—matcha and lo-fi beats all day~ 🍵🌿',
        'Best perk of living in 256: restaurants upstairs, and HaoHao signs for parcels downstairs! 📦✨',
        'AC set to a gentle 25°C and the oak platform bed is dangerously cozy~ 🛏️☁️',
        'Heard the Founders hang out in the 5/F Skyview suite, and 3/F is a lively co-living loft! 🎮🏢',
      ],
    },
  });
}

export function buildApartment256Floor3Interior(): Apartment256ResidentialFloorInterior {
  return buildResidentialApartmentFloor({
    floorId: 'floor3',
    floorNumber: '3',
    theme: 'nordic',
    floorWoodBase: '#e3cfa9',
    floorWoodGrain: '#c6ad84',
    wallColor: '#f7f8fb',
    accentWallColor: '#e2eef8',
    trimWoodColor: '#b38d62',
    sofaColor: '#e0b354',
    sofaAccentColor: '#e5887b',
    rugColor: '#f6e7dc',
    rugBorderColor: '#e5887b',
    fridgeColor: '#b9decb',
    acTemp: '24°C',
    bedBlanketStyle: {
      baseColor: '#e5887b',
      accentColor: '#fff8ee',
      pattern: 'polka',
      cuffColor: '#fffaf2',
    },
    hasWashingMachine: true,
    residentCandidateIds: ['willow', 'peachy', 'poppy', 'heartie', 'barnaby', 'gege', 'bluebell'],
    residentLines: {
      'zh-TW': [
        '3/F 北歐共享公寓最熱鬧啦！一陣打完機一齊搭𨋢上 7/F 打邊爐好唔好？🎮🍲',
        '喂邊個件衫洗完仲未喺部洗衣機拎出嚟呀～哈哈！🧺🐰',
        '合租 256 三樓真係好正，半夜肚餓直接上 8/F 買楊枝甘露返嚟食！🍮✨',
        '呢張芥末黃梳化軟到爆，今晚一齊睇戲食零食唔好瞓呀！🛋️🍿',
      ],
      en: [
        '3/F Nordic co-living loft is the liveliest floor! Hotpot on 7/F after this game round? 🎮🍲',
        'Hey roommates, whose laundry just finished spinning in the washer?! 🧺🐰',
        'Living in 256 is unbeatable—midnight mango pomelo sago runs straight up to 8/F! 🍮✨',
        'This mustard sofa is ridiculously comfy—movie night and snacks right here! 🛋️🍿',
      ],
    },
  });
}
