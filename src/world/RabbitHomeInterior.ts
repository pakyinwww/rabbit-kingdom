import * as THREE from 'three';
import { createFabricMaterial, IS_MOBILE } from '../config/performance';
import type { CircleCollider } from './CottageVillage';
import {
  getHomeBedBlanketStyle,
  RABBIT_HOME_SPEC_BY_ID,
  type RabbitHomeActivityAnim,
  type RabbitHomeFloorStyle,
  type RabbitHomeSpec,
} from './rabbitHomesData';
import {
  getBedDuvetTexture,
  type SleepBlanketStyle,
} from '../textures/bedBlanketTextures';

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
      for (let x = (y % 64 === 0 ? 0 : 16); x < size; x += 32) {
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
    // Warm oak wood planks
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

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.28;
  for (let y = 48; y < size - 36; y += 44) {
    for (let x = 48; x < size - 36; x += 44) {
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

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
  return sprite;
}

function buildSingleRabbitRoom(spec: RabbitHomeSpec): RabbitHomeRoomInstance {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 9.0;
  const roomD = 7.4;
  const roomH = 4.5;

  const wallMat = new THREE.MeshStandardMaterial({ color: spec.interiorWallColor, roughness: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: spec.trimColor, roughness: 0.8 });
  const accentMat = new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.78 });
  const roofTintMat = new THREE.MeshStandardMaterial({ color: spec.roofColor, roughness: 0.78 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#9c714d', roughness: 0.82 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#242329', roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e8c468',
    metalness: 0.5,
    roughness: 0.3,
  });
  const bedBlanketStyle = getHomeBedBlanketStyle(spec);
  const bedFabricMat = createFabricMaterial({
    map: getBedDuvetTexture(bedBlanketStyle),
    roughness: 0.9,
    sheen: 0.35,
    sheenColor: new THREE.Color('#ffffff'),
  });
  const sheetMat = createFabricMaterial({ color: '#fffaf4', roughness: 0.92 });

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

  // Center themed rug
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 3.0),
    new THREE.MeshStandardMaterial({
      map: createRugTexture(spec.rugColor, spec.rugAccentColor),
      roughness: 0.94,
    })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.015, 0.35);
  rug.receiveShadow = true;
  root.add(rug);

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

  // Framed personalized home poster on the back wall
  const posterFrame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.38, 0.08), roofTintMat);
  posterFrame.position.set(0, 2.7, -roomD / 2 + 0.16);
  backWallGroup.add(posterFrame);

  const posterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.48, 1.22),
    new THREE.MeshStandardMaterial({ map: createWallPosterTexture(spec), roughness: 0.45 })
  );
  posterFace.position.set(0, 2.7, -roomD / 2 + 0.21);
  backWallGroup.add(posterFace);

  // Left wall + sunny window
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, roomH, roomD), wallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWall.receiveShadow = true;
  leftWallGroup.add(leftWall);

  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.45, 1.65), trimMat);
  winFrame.position.set(-roomW / 2 + 0.14, 2.45, 0.55);
  const winGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.25, 1.45),
    new THREE.MeshStandardMaterial({
      color: '#dff4ff',
      emissive: '#fff2cc',
      emissiveIntensity: 0.65,
      roughness: 0.2,
    })
  );
  winGlow.position.set(-roomW / 2 + 0.17, 2.45, 0.55);
  leftWallGroup.add(winFrame, winGlow);

  // Right wall
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, roomH, roomD), wallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWall.receiveShadow = true;
  rightWallGroup.add(rightWall);

  // Front exit doormat
  const doorPos = new THREE.Vector3(0, 0, roomD / 2 - 0.55);
  const doorMatW = 1.9;
  const doorMatD = 1.0;
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(doorMatW, 0.04, doorMatD),
    new THREE.MeshStandardMaterial({ color: spec.roofColor, roughness: 0.92 })
  );
  doormat.position.set(doorPos.x, 0.02, doorPos.z);
  doormat.receiveShadow = true;
  root.add(doormat);

  // --- LEFT SIDE: Personalized Rest Bed / Futon ---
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

  const bedGroup = new THREE.Group();
  bedGroup.position.set(bedX, 0, bedZ);
  root.add(bedGroup);

  if (!isTatamiBed) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.16, 0.26, bedL + 0.14), woodMat);
    frame.position.y = 0.22;
    frame.castShadow = true;
    frame.receiveShadow = true;
    bedGroup.add(frame);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.18, 1.15, 0.16), roofTintMat);
    headboard.position.set(0, 0.68, -bedL / 2 - 0.06);
    headboard.castShadow = true;
    bedGroup.add(headboard);
  }

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW, isTatamiBed ? 0.16 : 0.28, bedL), sheetMat);
  mattress.position.y = bedTopY - (isTatamiBed ? 0.08 : 0.14);
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  const duvet = new THREE.Mesh(
    new THREE.BoxGeometry(bedW + 0.05, isCloudBed ? 0.24 : 0.14, bedL * 0.68),
    bedFabricMat
  );
  duvet.position.set(0, bedTopY + (isCloudBed ? 0.08 : 0.04), bedL * 0.16);
  duvet.castShadow = true;
  bedGroup.add(duvet);

  // Fluffy pillows (extra cloud mountain for 訓覺兔!)
  const pillowCount = isCloudBed ? 3 : 2;
  for (let i = 0; i < pillowCount; i++) {
    const px = pillowCount === 3 ? (i - 1) * 0.68 : (i === 0 ? -0.45 : 0.45);
    const pillow = new THREE.Mesh(
      new THREE.SphereGeometry(isCloudBed ? 0.36 : 0.26, 10, 8),
      i === 1 && isCloudBed ? accentMat : sheetMat
    );
    pillow.scale.set(1.25, 0.55, 0.92);
    pillow.position.set(px, bedTopY + 0.12, -bedL / 2 + 0.42);
    bedGroup.add(pillow);
  }

  // Bridal canopy posts for 結B ❤️ 婚B Wedding Villa
  if (spec.archStyle === 'weddingVilla') {
    for (const sx of [-bedW / 2, bedW / 2]) {
      for (const sz of [-bedL / 2, bedL / 2]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.35, 8), goldMat);
        post.position.set(sx, 1.2, sz);
        bedGroup.add(post);
      }
    }
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.1, 0.1, bedL + 0.1),
      new THREE.MeshStandardMaterial({ color: '#fff4f7', transparent: true, opacity: 0.72, roughness: 0.85 })
    );
    canopy.position.y = 2.38;
    bedGroup.add(canopy);
  }

  // Cozy bedside nightstand & glowing lamp
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.58, 0.54), woodMat);
  stand.position.set(bedX + bedW / 2 + 0.45, 0.29, bedZ - bedL / 2 + 0.35);
  stand.castShadow = true;
  root.add(stand);

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.26, 12),
    new THREE.MeshStandardMaterial({
      color: '#fff3cc',
      emissive: '#ffd27a',
      emissiveIntensity: 0.78,
      roughness: 0.35,
    })
  );
  lampShade.position.set(bedX + bedW / 2 + 0.45, 0.86, bedZ - bedL / 2 + 0.35);
  root.add(lampShade);

  // Floating Zzz sprites above bed when someone is sleeping
  const zzzSprites = [createZzzSprite(), createZzzSprite(), createZzzSprite()];
  zzzSprites.forEach((s) => root.add(s));

  // --- RIGHT SIDE: Signature Hobby Station (Unique per rabbit!) ---
  const hobbyGroup = new THREE.Group();
  const hx = 2.25;
  const hz = -1.25;
  hobbyGroup.position.set(hx, 0, hz);
  root.add(hobbyGroup);

  let hobbyIsSeated = true;
  let hobbyActorPos = new THREE.Vector3(hx - 0.15, 0.45, hz + 1.05);
  let hobbyActorYaw = Math.PI; // Facing back toward hobby desk/station (-Z)
  let customHobbySpots: RabbitHomeHobbySpot[] | null = null;
  let spinDisc: THREE.Object3D | null = null;
  let festiveLights: THREE.MeshStandardMaterial[] = [];

  const colliders: CircleCollider[] = [
    { x: bedX, z: bedZ, radius: isGiantBed ? 1.48 : 1.25 },
    { x: bedX + bedW / 2 + 0.45, z: bedZ - bedL / 2 + 0.35, radius: 0.4 },
    { x: hx, z: hz, radius: 1.08 },
  ];

  // Build bespoke hobby furniture per archStyle
  switch (spec.archStyle) {
    case 'giantCabin': {
      // Oversized swivel office chair + oak desk + glowing monitor + golden mug
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.76, 0.92), woodMat);
      desk.position.set(0, 0.38, -0.35);
      desk.castShadow = true;
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.62, 0.08),
        new THREE.MeshStandardMaterial({
          color: '#b9e3ff',
          emissive: '#75b8eb',
          emissiveIntensity: 0.55,
          roughness: 0.2,
        })
      );
      screen.position.set(-0.2, 1.15, -0.45);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.24, 10), goldMat);
      mug.position.set(0.62, 0.88, -0.2);

      // Giant plush office chair in front of desk
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.0), roofTintMat);
      chairSeat.position.set(0, 0.52, 0.85);
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.15, 0.22), roofTintMat);
      chairBack.position.set(0, 1.15, 1.28);
      const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.45, 10), darkMat);
      chairBase.position.set(0, 0.22, 0.85);
      hobbyGroup.add(desk, screen, mug, chairBase, chairSeat, chairBack);
      // Top surface of giant chairSeat: position.y (0.52) + half-height (0.11) = 0.63
      hobbyActorPos.set(hx, 0.63, hz + 0.82);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      customHobbySpots = [
        {
          pos: new THREE.Vector3(hx, 0.63, hz + 0.82),
          standPos: new THREE.Vector3(hx, 0, hz + 1.65),
          yaw: Math.PI,
          isSeated: true,
          anim: 'mulledWine',
          actionZh: spec.hobbyActionZh,
          actionEn: spec.hobbyActionEn,
          statusZh: spec.hobbyStatusZh,
          statusEn: spec.hobbyStatusEn,
        },
      ];
      break;
    }

    case 'greenhouse': {
      // Botanical shelf + colorful potted blooms + wooden painting easel + seat cushion
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.45, 0.52), woodMat);
      shelf.position.set(0, 0.72, -0.55);
      shelf.castShadow = true;
      hobbyGroup.add(shelf);
      const colors = ['#ff9db6', '#ffe078', '#89c4eb', '#c9a6f0'];
      for (let i = 0; i < 4; i++) {
        const bloom = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 8, 8),
          new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.75 })
        );
        bloom.position.set(-0.68 + i * 0.45, 1.62, -0.52);
        hobbyGroup.add(bloom);
      }
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.22, 14), accentMat);
      cushion.position.set(0, 0.11, 0.85);
      hobbyGroup.add(cushion);
      hobbyActorPos.set(hx, 0.22, hz + 0.85);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    case 'sleepyCloud': {
      // Marshmallow cloud pillow nest + glowing starry dome nightlight
      const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 });
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 8), cloudMat);
        p.scale.set(1.2, 0.6, 1.1);
        p.position.set(Math.cos(ang) * 0.52, 0.26, Math.sin(ang) * 0.45);
        hobbyGroup.add(p);
      }
      const nightlight = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 10),
        new THREE.MeshStandardMaterial({
          color: '#fff4c2',
          emissive: '#ffda6b',
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      nightlight.position.set(0.95, 0.38, -0.75);
      hobbyGroup.add(nightlight);
      hobbyActorPos.set(hx, 0.52, hz + 0.85);
      hobbyActorYaw = 0;
      hobbyIsSeated = false;
      break;
    }

    case 'floralAtelier': {
      // Vintage sewing table + dressmaker mannequin + standing gold mirror
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.75, 0.8), woodMat);
      table.position.set(-0.2, 0.38, -0.45);
      const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.82, 12), roofTintMat);
      skirt.position.set(0.95, 0.9, -0.45);
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 0.6, 8), woodMat);
      stand.position.set(0.95, 0.3, -0.45);
      const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.85, 0.1), goldMat);
      mirrorFrame.position.set(-0.25, 1.0, -0.95);
      const mirrorGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 1.65),
        new THREE.MeshStandardMaterial({ color: '#e6f2fa', metalness: 0.75, roughness: 0.12 })
      );
      mirrorGlass.position.set(-0.25, 1.0, -0.89);
      hobbyGroup.add(table, stand, skirt, mirrorFrame, mirrorGlass);
      hobbyActorPos.set(hx, 0, hz + 0.95);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      break;
    }

    case 'spotlessCottage': {
      // Pearl vanity table with Hollywood lit mirror & stool
      const vanity = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.76, 0.75), sheetMat);
      vanity.position.set(0, 0.38, -0.45);
      vanity.castShadow = true;
      const mirror = new THREE.Mesh(
        new THREE.CircleGeometry(0.55, 20),
        new THREE.MeshStandardMaterial({ color: '#eef7ff', metalness: 0.72, roughness: 0.12 })
      );
      mirror.position.set(0, 1.42, -0.78);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.58, 0.05, 8, 24),
        new THREE.MeshStandardMaterial({
          color: '#fff8e2',
          emissive: '#ffe9b0',
          emissiveIntensity: 0.8,
        })
      );
      ring.position.set(0, 1.42, -0.78);
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.45, 12), accentMat);
      stool.position.set(0, 0.22, 0.75);
      hobbyGroup.add(vanity, mirror, ring, stool);
      hobbyActorPos.set(hx, 0.45, hz + 0.75);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    case 'daisyCabin': {
      // Cozy carrot-snack & doodle low table + cookie jar + floor cushion
      const lowTable = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.48, 1.0), woodMat);
      lowTable.position.set(0, 0.24, -0.2);
      lowTable.castShadow = true;
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.24, 0.38, 12),
        new THREE.MeshStandardMaterial({ color: '#f2a45c', roughness: 0.45 })
      );
      jar.position.set(-0.35, 0.67, -0.2);
      const note = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.03, 0.36),
        new THREE.MeshStandardMaterial({ color: '#fff49e', roughness: 0.9 })
      );
      note.position.set(0.32, 0.5, -0.15);
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.18, 14), roofTintMat);
      cushion.position.set(0, 0.09, 0.88);
      hobbyGroup.add(lowTable, jar, note, cushion);
      // Top surface of floor cushion: position.y (0.09) + half-height (0.09) = 0.18
      hobbyActorPos.set(hx, 0.18, hz + 0.88);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    case 'miniBungalow': {
      // Mini Village-Chief command table with map & glowing laptop!
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 0.92), woodMat);
      desk.position.set(0, 0.31, -0.35);
      const mapSheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.02, 0.62),
        new THREE.MeshStandardMaterial({ color: '#c8e8b0', roughness: 0.85 })
      );
      mapSheet.position.set(-0.22, 0.63, -0.32);
      const laptop = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.34, 0.04),
        new THREE.MeshStandardMaterial({
          color: '#b8e1ff',
          emissive: '#7bc6ff',
          emissiveIntensity: 0.65,
        })
      );
      laptop.position.set(0.45, 0.82, -0.45);
      laptop.rotation.x = -0.25;
      const trophy = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.32, 10), goldMat);
      trophy.position.set(-0.72, 0.78, -0.58);
      const booster = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.38, 12), roofTintMat);
      booster.position.set(0, 0.19, 0.75);
      hobbyGroup.add(desk, mapSheet, laptop, trophy, booster);
      hobbyActorPos.set(hx, 0.38, hz + 0.75);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    case 'bunnyBakery': {
      // Pastel-pink mini oven & pastry counter with strawberry cake!
      const counter = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.84, 0.86), accentMat);
      counter.position.set(0, 0.42, -0.45);
      counter.castShadow = true;
      const ovenWindow = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.42, 0.05),
        new THREE.MeshStandardMaterial({
          color: '#ffcf87',
          emissive: '#ff9c42',
          emissiveIntensity: 0.75,
        })
      );
      ovenWindow.position.set(-0.35, 0.42, 0.0);
      const cake1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.3, 0.22, 14),
        new THREE.MeshStandardMaterial({ color: '#ffe5ec', roughness: 0.7 })
      );
      cake1.position.set(0.48, 0.95, -0.4);
      const cake2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.2, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: '#ffb5c9', roughness: 0.7 })
      );
      cake2.position.set(0.48, 1.15, -0.4);
      hobbyGroup.add(counter, ovenWindow, cake1, cake2);
      hobbyActorPos.set(hx, 0, hz + 0.78);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      break;
    }

    case 'fashionStudio': {
      // Glowing studio ring-light on tripod + clothing rack!
      const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.36, 1.35, 6), darkMat);
      tripod.position.set(-0.75, 0.68, -0.35);
      const ringLight = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.05, 10, 24),
        new THREE.MeshStandardMaterial({
          color: '#ffffff',
          emissive: '#fff4e0',
          emissiveIntensity: 1.1,
        })
      );
      ringLight.position.set(-0.75, 1.65, -0.35);
      const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 8), goldMat);
      rackBar.rotation.z = Math.PI / 2;
      rackBar.position.set(0.55, 1.55, -0.55);
      for (const sx of [-0.2, 1.3]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.55, 8), goldMat);
        leg.position.set(sx, 0.78, -0.55);
        hobbyGroup.add(leg);
      }
      const dressColors = ['#e07a6c', '#24272b', '#f5c2d1'];
      dressColors.forEach((col, i) => {
        const hanger = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.72, 0.08),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 })
        );
        hanger.position.set(0.15 + i * 0.4, 1.12, -0.55);
        hobbyGroup.add(hanger);
      });
      hobbyGroup.add(tripod, ringLight, rackBar);
      hobbyActorPos.set(hx, 0, hz + 0.92);
      hobbyActorYaw = Math.PI * 0.9;
      hobbyIsSeated = false;
      break;
    }

    case 'weddingVilla': {
      // Combined 結B ❤️ 婚B Bridal Cake & Red-Packet Lounge:
      // Left: 婚B's 3-tier wedding cake table + pastel stool;
      // Right: 結B's red-packet counting desk + chair (generously spaced so each triggers its own button!).
      const cakeTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.58, 0.72, 16), sheetMat);
      cakeTbl.position.set(-1.35, 0.36, -0.55);
      cakeTbl.castShadow = true;
      for (let tier = 0; tier < 3; tier++) {
        const r = 0.34 - tier * 0.08;
        const c = new THREE.Mesh(
          new THREE.CylinderGeometry(r, r, 0.21, 16),
          tier === 1 ? roofTintMat : sheetMat
        );
        c.position.set(-1.35, 0.82 + tier * 0.21, -0.55);
        hobbyGroup.add(c);
      }
      const topper = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.024, 8, 14), goldMat);
      topper.position.set(-1.35, 1.48, -0.55);
      const cakeStool = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.42, 14), roofTintMat);
      cakeStool.position.set(-1.35, 0.21, 0.62);
      hobbyGroup.add(cakeTbl, topper, cakeStool);

      // 結B's gentleman red-packet counting desk + lucky 利是 stacks + chair
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.76, 0.82), darkMat);
      desk.position.set(0.85, 0.38, -0.5);
      desk.castShadow = true;
      const redMat = new THREE.MeshStandardMaterial({ color: '#d93232', roughness: 0.55 });
      for (let i = 0; i < 6; i++) {
        const packet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.32), redMat);
        packet.position.set(0.42 + (i % 3) * 0.38, 0.79 + Math.floor(i / 3) * 0.06, -0.45);
        packet.rotation.y = (i - 2.5) * 0.12;
        hobbyGroup.add(packet);
      }
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.46, 0.68), darkMat);
      chair.position.set(0.85, 0.23, 0.68);
      hobbyGroup.add(desk, chair);

      hobbyActorPos.set(hx - 1.35, 0.42, hz + 0.62);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      customHobbySpots = [
        {
          pos: new THREE.Vector3(hx - 1.35, 0.42, hz + 0.62),
          standPos: new THREE.Vector3(hx - 1.35, 0, hz + 1.38),
          yaw: Math.PI,
          isSeated: true,
          anim: 'eating',
          actionZh: '按 E 坐喺蛋糕枱嘆結婚蛋糕 🎂💕',
          actionEn: 'Press E — Enjoy 3-Tier Wedding Cake 🎂💕',
          statusZh: '喺三層結婚蛋糕枱前開心品嚐忌廉蛋糕～ 🎂✨',
          statusEn: 'Happily enjoying a slice of 3-tier wedding cake~ 🎂✨',
        },
        {
          pos: new THREE.Vector3(hx + 0.85, 0.46, hz + 0.68),
          standPos: new THREE.Vector3(hx + 0.85, 0, hz + 1.46),
          yaw: Math.PI,
          isSeated: true,
          anim: 'laisee',
          actionZh: '按 E 坐書枱點算人情利是 🧧🎩',
          actionEn: 'Press E — Count Red Packets at Desk 🧧🎩',
          statusZh: '坐喺人情書枱逐封點算現金、PayMe 同紅蘿蔔利是！🧧✨',
          statusEn: 'Seated at the desk tallying wedding red packets! 🧧✨',
        },
      ];
      break;
    }

    case 'thickFootDojo': {
      // Combined 白色粗腳兔 & 啡色粗腳兔 Twin Dojo Training + Zen Tea Room:
      // 1. Back-left: Hanging red heavy punching bag (kick training)
      // 2. Back-right: Wooden Wing-Chun training dummy (punch training)
      // 3. Front-right: Low Zen mint-tea table + tatami floor cushion (sipping Zen mint tea!)
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 0.12), woodMat);
      topBar.position.set(-1.1, 2.35, -0.6);
      for (const sx of [-1.74, -0.46]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.35, 0.12), woodMat);
        post.position.set(sx, 1.18, -0.6);
        hobbyGroup.add(post);
      }
      const bag = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.28, 1.2, 14),
        new THREE.MeshStandardMaterial({ color: '#d44233', roughness: 0.62 })
      );
      bag.position.set(-1.1, 1.44, -0.6);
      bag.castShadow = true;
      hobbyGroup.add(topBar, bag);

      // Wooden training dummy (木人樁)
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.72, 10), woodMat);
      trunk.position.set(0.62, 0.86, -0.6);
      trunk.castShadow = true;
      const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8), woodMat);
      arm1.rotation.x = Math.PI / 2;
      arm1.position.set(0.49, 1.26, -0.3);
      const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8), woodMat);
      arm2.rotation.x = Math.PI / 2;
      arm2.position.set(0.74, 1.1, -0.3);
      hobbyGroup.add(trunk, arm1, arm2);

      // Dedicated Zen Mint-Tea Table + Teapot + Cups + Floor Cushion (front-right corner!)
      const teaTable = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.36, 0.74), woodMat);
      teaTable.position.set(1.15, 0.18, 1.55);
      teaTable.castShadow = true;
      const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), accentMat);
      teapot.position.set(1.02, 0.48, 1.55);
      const teaCup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.09, 10), sheetMat);
      teaCup.position.set(1.36, 0.41, 1.62);
      const teaCushion = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.14, 14), accentMat);
      teaCushion.position.set(1.15, 0.07, 2.42);
      hobbyGroup.add(teaTable, teapot, teaCup, teaCushion);
      colliders.push({ x: hx + 1.15, z: hz + 1.55, radius: 0.65 });

      hobbyActorPos.set(hx - 1.1, 0, hz + 0.52);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      customHobbySpots = [
        {
          pos: new THREE.Vector3(hx - 1.1, 0, hz + 0.52),
          standPos: new THREE.Vector3(hx - 1.1, 0, hz + 0.95),
          yaw: Math.PI,
          isSeated: false,
          anim: 'kungfuKick',
          actionZh: '按 E 喺紅沙包練粗腳無影腳 🦵🥋',
          actionEn: 'Press E — Kick the Dojo Sandbag 🦵🥋',
          statusZh: '哈呀！對住紅沙包狂踢粗腳無影腳！🦵🔥',
          statusEn: 'Hi-yah! Drilling thick-foot flying kicks on the sandbag! 🦵🔥',
        },
        {
          pos: new THREE.Vector3(hx + 0.62, 0, hz + 0.52),
          standPos: new THREE.Vector3(hx + 0.62, 0, hz + 0.95),
          yaw: Math.PI,
          isSeated: false,
          anim: 'kungfuPunch',
          actionZh: '按 E 打木人樁練連環拳 🥊🥋',
          actionEn: 'Press E — Punch the Wooden Dummy 🥊🥋',
          statusZh: '喝！對住木人樁紮馬練粗腳連環拳！🥊🔥',
          statusEn: 'Hah! Drilling grandmaster combos on the wooden dummy! 🥊🔥',
        },
        {
          pos: new THREE.Vector3(hx + 1.15, 0.14, hz + 2.42),
          standPos: new THREE.Vector3(hx + 0.25, 0, hz + 2.42),
          yaw: Math.PI,
          isSeated: true,
          anim: 'mulledWine',
          actionZh: '按 E 坐喺茶枱嘆薄荷禪茶 🍵✨',
          actionEn: 'Press E — Sit & Sip Zen Mint Tea 🍵✨',
          statusZh: '坐喺榻榻米茶枱嘆住熱薄荷禪茶，靜心寫意～ 🍵✨',
          statusEn: 'Sipping warm Zen mint tea on the tatami cushion~ 🍵✨',
        },
      ];
      break;
    }

    case 'roseLoft': {
      // Indie writer's desk + glowing MacBook + acoustic guitar + vase of red roses!
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.74, 0.86), woodMat);
      desk.position.set(0, 0.37, -0.42);
      const laptop = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.36, 0.04),
        new THREE.MeshStandardMaterial({
          color: '#f7d6e6',
          emissive: '#e8a2c2',
          emissiveIntensity: 0.6,
        })
      );
      laptop.position.set(-0.1, 0.94, -0.5);
      laptop.rotation.x = -0.22;
      const rose = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#c9384f', roughness: 0.75 })
      );
      rose.position.set(0.65, 1.08, -0.45);
      const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.3, 10), sheetMat);
      vase.position.set(0.65, 0.89, -0.45);
      const guitar = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 10, 10),
        new THREE.MeshStandardMaterial({ color: '#d48d46', roughness: 0.6 })
      );
      guitar.scale.set(0.9, 1.15, 0.4);
      guitar.position.set(-1.15, 0.55, -0.4);
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.45, 12), roofTintMat);
      stool.position.set(0, 0.22, 0.75);
      hobbyGroup.add(desk, laptop, vase, rose, guitar, stool);
      hobbyActorPos.set(hx, 0.45, hz + 0.75);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    case 'heartCottage': {
      // Heart-knit & repair workbench + yarn basket + heart pillow!
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.8, 0.86), woodMat);
      bench.position.set(0, 0.4, -0.42);
      bench.castShadow = true;
      const yarn1 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), roofTintMat);
      yarn1.position.set(-0.45, 0.96, -0.35);
      const yarn2 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), accentMat);
      yarn2.position.set(-0.12, 0.94, -0.42);
      const wrench = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.06, 0.12),
        new THREE.MeshStandardMaterial({ color: '#aeb6c2', metalness: 0.65, roughness: 0.3 })
      );
      wrench.position.set(0.45, 0.84, -0.3);
      wrench.rotation.y = 0.45;
      hobbyGroup.add(bench, yarn1, yarn2, wrench);
      hobbyActorPos.set(hx, 0, hz + 0.78);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      break;
    }

    case 'velvetLoft': {
      // Sleek matte-black vinyl turntable console with SPINNING record + velvet chair!
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.76, 0.78), darkMat);
      consoleBox.position.set(0, 0.38, -0.45);
      consoleBox.castShadow = true;
      const vinylGroup = new THREE.Group();
      vinylGroup.position.set(-0.15, 0.8, -0.45);
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.03, 20),
        new THREE.MeshStandardMaterial({ color: '#111116', roughness: 0.25 })
      );
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 14), accentMat);
      const dot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.03), sheetMat);
      dot.position.x = 0.14;
      vinylGroup.add(disc, label, dot);
      spinDisc = vinylGroup;

      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.46, 0.84), darkMat);
      chair.position.set(0, 0.23, 0.88);
      hobbyGroup.add(consoleBox, vinylGroup, chair);
      hobbyActorPos.set(hx, 0.46, hz + 0.88);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    case 'handbagBoutique': {
      // Illuminated bunny-handbag shelf + tiered afternoon tea table!
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.55, 0.45), sheetMat);
      shelf.position.set(0, 0.78, -0.78);
      const bagCols = ['#fffaf4', '#f5b3c4', '#b51b42', '#ffd899'];
      bagCols.forEach((col, i) => {
        const bag = new THREE.Mesh(
          new THREE.SphereGeometry(0.17, 8, 8),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
        );
        bag.position.set(-0.62 + i * 0.42, 1.72, -0.74);
        hobbyGroup.add(bag);
      });
      const teaTable = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.52, 0.56, 14), roofTintMat);
      teaTable.position.set(0, 0.28, 0.05);
      const teaSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.42, 12), accentMat);
      teaSeat.position.set(0, 0.21, 1.02);
      hobbyGroup.add(shelf, teaTable, teaSeat);
      hobbyActorPos.set(hx, 0.42, hz + 1.02);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    case 'christmasCabin': {
      // Gift-wrapping workbench + copper mulled wine kettle + glowing mini Christmas tree!
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.78, 0.86), woodMat);
      table.position.set(-0.15, 0.39, -0.42);
      const gift = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.42), roofTintMat);
      gift.position.set(-0.5, 0.95, -0.4);
      const kettle = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 12, 10),
        new THREE.MeshStandardMaterial({ color: '#c4743e', metalness: 0.55, roughness: 0.32 })
      );
      kettle.position.set(0.35, 0.96, -0.4);

      // Glowing indoor Christmas tree
      const treeMat = new THREE.MeshStandardMaterial({ color: '#246b42', roughness: 0.85 });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.65, 10), treeMat);
      cone.position.set(1.25, 1.05, -0.65);
      const bulbColors = ['#ff5757', '#ffd659', '#6ee7b7'];
      bulbColors.forEach((col, i) => {
        const bMat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.85,
        });
        festiveLights.push(bMat);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), bMat);
        bulb.position.set(1.25 + (i - 1) * 0.24, 0.85 + i * 0.32, -0.25);
        hobbyGroup.add(bulb);
      });
      hobbyGroup.add(table, gift, kettle, cone);
      hobbyActorPos.set(hx - 0.15, 0, hz + 0.78);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      break;
    }
  }

  // Warm cozy room lighting
  const roomAmbient = new THREE.HemisphereLight('#fff8ed', '#cbb092', 0.96);
  root.add(roomAmbient);

  const ceilingLight = new THREE.PointLight('#ffe8be', 2.35, 15, 1.35);
  ceilingLight.position.set(0, 3.9, 0.15);
  ceilingLight.castShadow = !IS_MOBILE;
  root.add(ceilingLight);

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
      return out.set(
        bedX + xOffset,
        duvetTopY + 0.27 * scale,
        bedHeadZ + 1.66 * scale
      );
    },
    hobbySpot,
    hobbyActorPos,
    hobbyActorYaw,
    hobbyIsSeated,
    hobbyActorSpots,
    roomHalfW: roomW / 2 - 0.75,
    roomHalfD: roomD / 2 - 0.75,
    colliders,
    update(dt: number, elapsed: number, someoneSleeping: boolean, cameraPos?: THREE.Vector3) {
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
