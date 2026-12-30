import * as THREE from 'three';
import { addIndoorShadowSpotLight, createFabricMaterial } from '../config/performance';
import type { OutfitSpec } from '../data/items';
import { DialogueCloud } from '../entities/DialogueCloud';
import { FounderLeungDoll } from '../entities/FounderLeungDoll';
import { RabbitDoll, type RabbitDollConfig, type RabbitExpression } from '../entities/RabbitDoll';
import type { RabbitActor } from '../entities/rabbitFamily';
import { getLocale } from '../i18n/translations';
import type { CircleCollider } from './CottageVillage';

export type ReceptionistSeason = 'winter' | 'summer';

/** 皓皓兔 Winter Costume: red cape with white plush collar puffs, red ties & white pom-poms, cream shirt, dark navy shorts. */
export const HAOHAO_WINTER_OUTFIT: OutfitSpec = {
  outfitStyle: 'winterCape',
  shirtColor: '#e9e6dc',
  shirtAccentColor: '#dcd7c9',
  shirtPattern: 'wool',
  bowColor: '#b91d2b',
  shortsColor: '#1d2433',
  capeColor: '#b91d2b',
  buttonColor: '#b48a5b',
};

/** 皓皓兔 Summer Costume: sleeveless blue-grey & off-white striped tank with wooden neckline button, brown corduroy shorts. */
export const HAOHAO_SUMMER_OUTFIT: OutfitSpec = {
  outfitStyle: 'summerTank',
  shirtColor: '#f1efe8',
  shirtAccentColor: '#566472',
  shirtPattern: 'stripes',
  bowColor: '#b48a5b',
  shortsColor: '#523b26',
  buttonColor: '#b48a5b',
};

export function getDefaultReceptionistSeason(): ReceptionistSeason {
  const month = new Date().getMonth() + 1; // 1..12
  return month >= 11 || month <= 3 ? 'winter' : 'summer';
}

export const HAOHAO_DOLL_CONFIG: RabbitDollConfig = {
  id: 'haohao',
  name: '皓皓兔',
  furColor: '#ece7da',
  innerEarColor: '#ebc2c8',
  noseColor: '#3f261c',
  ...HAOHAO_WINTER_OUTFIT,
  scale: 0.88,
  seed: 2560,
};

/** 哥哥兔 (皓皓兔's older brother): warm tan bouclé plush fur, cream inner ears, dark navy knit hoodie with cream hearts & drawstrings, blue denim shorts. */
export const GEGE_DOLL_CONFIG: RabbitDollConfig = {
  id: 'gege',
  name: '哥哥兔',
  furColor: '#d6be9c',
  innerEarColor: '#f3ede2',
  noseColor: '#191716',
  shirtColor: '#1b3149',
  shirtAccentColor: '#ede8db',
  shirtPattern: 'knitHearts',
  bowColor: '#16273c',
  shortsColor: '#375470',
  outfitStyle: 'knitHoodie',
  scale: 0.98,
  seed: 2561,
};

/** 芥花籽油王 (Canola Oil Sheikh): cream plush bunny with pink inner ears, red fur-trimmed hooded cape, dark forest-green white-polka-dot top, brown corduroy shorts. */
export const CANOLA_OIL_KING_CONFIG: RabbitDollConfig = {
  id: 'canolaOilKing',
  name: '芥花籽油王',
  furColor: '#e7e1d4',
  innerEarColor: '#ecc4cb',
  noseColor: '#3a2117',
  outfitStyle: 'winterCape',
  capeColor: '#c41e18',
  hoodColor: '#c41e18',
  shirtColor: '#154132',
  shirtAccentColor: '#f2efe6',
  shirtPattern: 'polka',
  bowColor: '#c41e18',
  shortsColor: '#4d3124',
  scale: 0.92,
  seed: 2562,
};

/** 花生油王 (Peanut Oil Sheikh): warm golden-tan plush bunny with cream inner ears, red fur-trimmed hooded cape, burgundy white-polka-dot top, dark charcoal corduroy shorts. */
export const PEANUT_OIL_KING_CONFIG: RabbitDollConfig = {
  id: 'peanutOilKing',
  name: '花生油王',
  furColor: '#d4b48c',
  innerEarColor: '#efe7d8',
  noseColor: '#191716',
  outfitStyle: 'winterCape',
  capeColor: '#c81b1a',
  hoodColor: '#c81b1a',
  shirtColor: '#731d29',
  shirtAccentColor: '#f2efe6',
  shirtPattern: 'polka',
  bowColor: '#c81b1a',
  shortsColor: '#1d211d',
  footPadColor: '#efe7d6',
  scale: 0.94,
  seed: 2563,
};

export type GegeLobbyMode = 'none' | 'bully' | 'clean';

export interface LobbyDialogueCloudEntry {
  id: string;
  name: string;
  furColor: string;
  shirtColor: string;
  visible: boolean;
  cloud: DialogueCloud;
}

export interface Apartment256LobbyInterior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  doorPos: THREE.Vector3;
  isOnExitMat: (pos: THREE.Vector3) => boolean;
  receptionSpot: THREE.Vector3;
  elevatorSpot: THREE.Vector3;
  loungeSofaSpot: THREE.Vector3;
  loungeSeatSurface: THREE.Vector3;
  loungeSeatYaw: number;
  loungeNpcSeatSurface: THREE.Vector3;
  loungeNpcSeatYaw: number;
  loungeNpcSleepSurface: THREE.Vector3;
  loungeNpcSleepYaw: number;
  loungeNpcSleepSpot: THREE.Vector3;
  statueSpot: THREE.Vector3;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  getReceptionistSeason: () => ReceptionistSeason;
  setReceptionistSeason: (season: ReceptionistSeason) => void;
  setReceptionistHidden: (hidden: boolean) => void;
  isReceptionistHidden: () => boolean;
  triggerReceptionistReact: (hop?: boolean, expression?: RabbitExpression) => void;
  showReceptionistLine: (text: string, duration?: number) => void;
  triggerConciergeBell: () => void;
  onEnterLobby: (
    playerId?: string,
    sofaTaken?: boolean,
    rabbits?: readonly RabbitActor[]
  ) => void;
  onLeaveLobby: () => void;
  isLeungVisitingReception: () => boolean;
  getGegeLobbyMode: () => GegeLobbyMode;
  areOilKingsOnSofa: () => boolean;
  getDialogueClouds: () => LobbyDialogueCloudEntry[];
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

function seededRand(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Large-format warm cream/beige travertine & marble lobby floor tiles.
 */
function createMarbleFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(25601);

  ctx.fillStyle = '#e7dfd3';
  ctx.fillRect(0, 0, size, size);

  const cols = 2;
  const rows = 4;
  const tileW = size / cols;
  const tileH = size / rows;

  for (let r = 0; r < rows; r++) {
    const xShift = (r % 2) * (tileW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const tx = c * tileW + xShift;
      const ty = r * tileH;
      const tone = Math.round((rand() - 0.5) * 14);
      ctx.fillStyle = `rgb(${232 + tone}, ${223 + tone}, ${210 + tone})`;
      ctx.fillRect(tx, ty, tileW, tileH);

      // Soft warm marble veining inside each tile
      ctx.save();
      ctx.beginPath();
      ctx.rect(tx, ty, tileW, tileH);
      ctx.clip();
      for (let v = 0; v < 4; v++) {
        ctx.strokeStyle = `rgba(176, 158, 134, ${0.12 + rand() * 0.14})`;
        ctx.lineWidth = 1.5 + rand() * 2.5;
        ctx.beginPath();
        const sy = ty + rand() * tileH;
        ctx.moveTo(tx - 10, sy);
        ctx.bezierCurveTo(
          tx + tileW * 0.35,
          sy + (rand() - 0.5) * 34,
          tx + tileW * 0.65,
          sy + (rand() - 0.5) * 34,
          tx + tileW + 10,
          sy + (rand() - 0.5) * 24
        );
        ctx.stroke();
      }
      ctx.restore();

      // Crisp thin grout line
      ctx.strokeStyle = 'rgba(148, 136, 120, 0.34)';
      ctx.lineWidth = 2;
      ctx.strokeRect(tx, ty, tileW, tileH);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4.5, 3.6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Warm backlit honey-cream onyx marble feature wall with "256 RESIDENCE" branding.
 */
function createFeatureWallTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(25602);

  // Warm backlit alabaster / honey onyx base gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#f5ecdc');
  grad.addColorStop(0.32, '#efe0c6');
  grad.addColorStop(0.55, '#e2caa3');
  grad.addColorStop(0.74, '#f2e4cb');
  grad.addColorStop(1, '#e8d5b5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Horizontal stratified onyx veins (matching Photo 1 feature wall)
  for (let i = 0; i < 18; i++) {
    const yBase = 40 + (i / 18) * (h - 80);
    ctx.strokeStyle =
      i % 3 === 0
        ? `rgba(182, 145, 96, ${0.14 + rand() * 0.14})`
        : `rgba(255, 250, 238, ${0.22 + rand() * 0.18})`;
    ctx.lineWidth = 4 + rand() * 14;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= w; x += 64) {
      const wave = Math.sin(x * 0.008 + i * 1.1) * 14 + (rand() - 0.5) * 8;
      ctx.lineTo(x, yBase + wave);
    }
    ctx.stroke();
  }

  // Soft perimeter backlit glow vignette
  const glowGrad = ctx.createRadialGradient(w * 0.35, h * 0.5, 40, w * 0.45, h * 0.5, w * 0.65);
  glowGrad.addColorStop(0, 'rgba(255, 251, 236, 0.25)');
  glowGrad.addColorStop(1, 'rgba(195, 162, 112, 0.14)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, w, h);

  // Sleek architectural geometric logo + "256 RESIDENCE" lettering on the left-center
  const logoX = w * 0.34;
  const logoTopY = h * 0.16;

  // Vertical metallic architectural tower bars emblem (inspired by Photo 1)
  ctx.strokeStyle = '#3d3935';
  ctx.lineWidth = 3;
  const barOffsets = [-22, -11, 0, 11, 22];
  const barHeights = [104, 126, 142, 126, 104];
  barOffsets.forEach((bx, idx) => {
    const bh = barHeights[idx];
    const by = logoTopY + (142 - bh) * 0.5;
    ctx.strokeRect(logoX + bx - 3.5, by, 7, bh);
  });

  // Subtle horizontal accent line
  ctx.strokeStyle = 'rgba(72, 64, 56, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(logoX - 68, logoTopY + 160);
  ctx.lineTo(logoX + 68, logoTopY + 160);
  ctx.stroke();

  // Crisp serif/architectural lettering
  ctx.fillStyle = '#2f2c29';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 54px "Georgia", "Times New Roman", serif';
  ctx.fillText('2 5 6', logoX, logoTopY + 206);

  ctx.font = '500 26px "Georgia", "Times New Roman", serif';
  ctx.fillStyle = '#47423c';
  ctx.fillText('R E S I D E N C E', logoX, logoTopY + 258);

  ctx.font = '400 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#6c6358';
  ctx.fillText('RABBIT KINGDOM  •  CONCIERGE LOBBY', logoX, logoTopY + 294);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * White & soft gold-veined marble for the concierge reception desk.
 */
function createDeskMarbleTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(25603);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#f7f3ec');
  grad.addColorStop(0.28, '#efe7da');
  grad.addColorStop(0.65, '#f9f6f1');
  grad.addColorStop(1, '#fffdf9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle wavy warm grey/taupe veins across top third like Photo 1 desk
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = `rgba(170, 152, 130, ${0.14 + rand() * 0.16})`;
    ctx.lineWidth = 2 + rand() * 5;
    ctx.beginPath();
    const y0 = 18 + rand() * (h * 0.45);
    ctx.moveTo(0, y0);
    for (let x = 0; x <= w; x += 48) {
      ctx.lineTo(x, y0 + Math.sin(x * 0.018 + i) * 14 + (rand() - 0.5) * 6);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Abstract marbled swirl canvas artwork (matching Photos 2 & 3).
 */
function createAbstractArtworkTexture(seed: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(seed);

  // Soft warm alabaster / silver-grey ground
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, '#e9e5de');
  bg.addColorStop(0.5, '#d8d3cb');
  bg.addColorStop(1, '#ece8e0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Large swirling organic wave strokes in charcoal, slate, white & warm gold
  const cx = size * 0.54;
  const cy = size * 0.52;
  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2.4 + rand() * 0.4;
    const radius = 35 + rand() * 195;
    const x1 = cx + Math.cos(angle) * radius;
    const y1 = cy + Math.sin(angle) * radius;
    const x2 = cx + Math.cos(angle + 1.1) * (radius * 0.82);
    const y2 = cy + Math.sin(angle + 1.1) * (radius * 0.82);

    const palette = [
      'rgba(48, 50, 56, 0.24)',
      'rgba(92, 95, 102, 0.22)',
      'rgba(248, 245, 240, 0.42)',
      'rgba(196, 165, 102, 0.26)',
      'rgba(66, 74, 88, 0.20)',
    ];
    ctx.strokeStyle = palette[i % palette.length];
    ctx.lineWidth = 10 + rand() * 28;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(
      cx + (rand() - 0.5) * 140,
      cy + (rand() - 0.5) * 140,
      x2,
      y2
    );
    ctx.stroke();
  }

  // Darker dramatic upper-left & center-vortex accents
  for (let k = 0; k < 14; k++) {
    ctx.fillStyle = k % 3 === 0 ? 'rgba(186, 152, 86, 0.28)' : 'rgba(42, 44, 50, 0.22)';
    ctx.beginPath();
    ctx.ellipse(
      size * (0.18 + rand() * 0.65),
      size * (0.15 + rand() * 0.7),
      18 + rand() * 44,
      8 + rand() * 20,
      rand() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Subtle metallic gold border trim
  ctx.strokeStyle = '#c8ab6b';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dark charcoal entrance mat with subtle "256 RESIDENCE" lettering (Photos 1 & 2).
 */
function createEntranceMatTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(25609);

  ctx.fillStyle = '#383d46';
  ctx.fillRect(0, 0, w, h);

  // Subtle woven carpet grain
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(rand() * w, rand() * h, 3, 2);
  }

  // Border inset
  ctx.strokeStyle = 'rgba(212, 218, 228, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.fillStyle = 'rgba(232, 236, 244, 0.72)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 34px "Georgia", serif';
  ctx.fillText('256 RESIDENCE', w / 2, h / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the luxury modern residential lobby for 256 Residence,
 * inspired by the warm-lit marble feature wall, backlit concierge desk,
 * recessed slatted ceiling with linear LED strips & multi-ring chandelier,
 * structural pillars, and navy-accented cream lounge seating.
 */
export function buildApartment256LobbyInterior(): Apartment256LobbyInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 33.8;
  const roomD = 11.2;
  const roomH = 4.7;

  // --- Shared Luxury Materials ---
  const marbleTex = createMarbleFloorTexture();
  marbleTex.repeat.set(9, 3);
  const floorMat = new THREE.MeshStandardMaterial({
    map: marbleTex,
    roughness: 0.26,
    metalness: 0.06,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: '#f3f1ec',
    roughness: 0.86,
  });
  const pillarMat = new THREE.MeshStandardMaterial({
    color: '#c9c8c5',
    roughness: 0.78,
  });
  const whiteColMat = new THREE.MeshStandardMaterial({
    color: '#f7f6f3',
    roughness: 0.62,
  });
  const ceilingWhiteMat = new THREE.MeshStandardMaterial({
    color: '#f7f7f5',
    roughness: 0.88,
  });
  const ceilingNavyCoveMat = new THREE.MeshStandardMaterial({
    color: '#1e3052',
    roughness: 0.72,
  });
  const slatMat = new THREE.MeshStandardMaterial({
    color: '#b8a993',
    roughness: 0.56,
    metalness: 0.22,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d8b464',
    metalness: 0.74,
    roughness: 0.24,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#cfd4dc',
    metalness: 0.68,
    roughness: 0.28,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#32363d',
    metalness: 0.55,
    roughness: 0.35,
  });
  const warmLedMat = new THREE.MeshStandardMaterial({
    color: '#fff9e8',
    emissive: '#ffdf9e',
    emissiveIntensity: 1.45,
    roughness: 0.2,
  });
  const softGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff6de',
    emissive: '#ffd584',
    emissiveIntensity: 0.95,
    roughness: 0.25,
  });
  const creamSofaMat = createFabricMaterial({
    color: '#e6dfd4',
    roughness: 0.84,
    sheen: 0.4,
    sheenColor: new THREE.Color('#faf6ef'),
  });
  const navyVelvetMat = createFabricMaterial({
    color: '#1e3a5f',
    roughness: 0.74,
    sheen: 0.55,
    sheenColor: new THREE.Color('#476ea3'),
  });
  const lightPillowMat = createFabricMaterial({
    color: '#f3ede2',
    roughness: 0.88,
    sheen: 0.35,
    sheenColor: new THREE.Color('#ffffff'),
  });
  const marbleTableTopMat = new THREE.MeshStandardMaterial({
    color: '#f4f0e8',
    roughness: 0.22,
    metalness: 0.05,
  });
  const glassDoorMat = new THREE.MeshStandardMaterial({
    color: '#dcebf7',
    transparent: true,
    opacity: 0.36,
    roughness: 0.12,
    metalness: 0.15,
  });

  // =========================================================================
  // 1. FLOOR & CUTAWAY WALLS
  // =========================================================================
  const floor = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.2, roomD), floorMat);
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  root.add(floor);

  const backWallGroup = new THREE.Group();
  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(backWallGroup, leftWallGroup, rightWallGroup, frontWallGroup, ceilingGroup);

  // Back wall (-Z)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.26), wallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWall.receiveShadow = true;
  backWallGroup.add(backWall);

  // Left wall (-X)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, roomH, roomD), wallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWall.receiveShadow = true;
  leftWallGroup.add(leftWall);

  // Right wall (+X)
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, roomH, roomD), wallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWall.receiveShadow = true;
  rightWallGroup.add(rightWall);

  // Subtle floor skirting boards along back, left, right walls
  const skirtMat = new THREE.MeshStandardMaterial({ color: '#e2dfd9', roughness: 0.72 });
  const backSkirt = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.2, 0.16, 0.06), skirtMat);
  backSkirt.position.set(0, 0.08, -roomD / 2 + 0.15);
  backWallGroup.add(backSkirt);

  const leftSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, roomD - 0.2), skirtMat);
  leftSkirt.position.set(-roomW / 2 + 0.15, 0.08, 0);
  leftWallGroup.add(leftSkirt);

  const rightSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, roomD - 0.2), skirtMat);
  rightSkirt.position.set(roomW / 2 - 0.15, 0.08, 0);
  rightWallGroup.add(rightSkirt);

  // Front glass entrance wall (+Z, cutaway when camera is behind +Z)
  const frontSideW = Math.max(4.4, (roomW - 6.0) / 2);
  const frontLeftPillar = new THREE.Mesh(new THREE.BoxGeometry(frontSideW, roomH, 0.24), wallMat);
  frontLeftPillar.position.set(-roomW / 2 + frontSideW / 2, roomH / 2, roomD / 2);
  const frontRightPillar = new THREE.Mesh(new THREE.BoxGeometry(frontSideW, roomH, 0.24), wallMat);
  frontRightPillar.position.set(roomW / 2 - frontSideW / 2, roomH / 2, roomD / 2);
  const frontTransom = new THREE.Mesh(new THREE.BoxGeometry(6.2, roomH - 2.8, 0.24), wallMat);
  frontTransom.position.set(0, 2.8 + (roomH - 2.8) / 2, roomD / 2);
  const glassLeft = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.75, 0.06), glassDoorMat);
  glassLeft.position.set(-1.45, 1.38, roomD / 2);
  const glassRight = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.75, 0.06), glassDoorMat);
  glassRight.position.set(1.45, 1.38, roomD / 2);
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.1, 0.16), steelMat);
  doorFrameTop.position.set(0, 2.78, roomD / 2);
  frontWallGroup.add(
    frontLeftPillar,
    frontRightPillar,
    frontTransom,
    glassLeft,
    glassRight,
    doorFrameTop
  );

  // =========================================================================
  // 2. RECESSED WARM-LIT MARBLE FEATURE WALL ("256 RESIDENCE") & CONCIERGE DESK
  // =========================================================================
  // Positioned along the left-back wall (-X = -7.0 to +0.2, Z = -roomD/2)
  const featureW = 6.8;
  const featureH = 3.15;
  const featureX = -3.65;
  const featureZ = -roomD / 2 + 0.17;

  const featureTex = createFeatureWallTexture();
  const featureMat = new THREE.MeshStandardMaterial({
    map: featureTex,
    emissive: new THREE.Color('#ffdfa3'),
    emissiveMap: featureTex,
    emissiveIntensity: 0.28,
    roughness: 0.24,
    metalness: 0.04,
  });
  const featurePanel = new THREE.Mesh(new THREE.BoxGeometry(featureW, featureH, 0.08), featureMat);
  featurePanel.position.set(featureX, 2.08, featureZ);
  backWallGroup.add(featurePanel);

  // Recessed architectural surround frame + warm LED cove glow strips around the feature wall
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(featureW + 0.4, 0.26, 0.26), wallMat);
  frameTop.position.set(featureX, 2.08 + featureH / 2 + 0.13, featureZ + 0.08);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(featureW + 0.4, 0.5, 0.26), wallMat);
  frameBot.position.set(featureX, 0.25, featureZ + 0.08);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.24, featureH + 0.2, 0.26), wallMat);
  frameL.position.set(featureX - featureW / 2 - 0.12, 2.08, featureZ + 0.08);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.24, featureH + 0.2, 0.26), wallMat);
  frameR.position.set(featureX + featureW / 2 + 0.12, 2.08, featureZ + 0.08);
  backWallGroup.add(frameTop, frameBot, frameL, frameR);

  const featureTopLed = new THREE.Mesh(new THREE.BoxGeometry(featureW - 0.08, 0.05, 0.05), softGlowMat);
  featureTopLed.position.set(featureX, 2.08 + featureH / 2 - 0.03, featureZ + 0.08);
  const featureBotLed = new THREE.Mesh(new THREE.BoxGeometry(featureW - 0.08, 0.05, 0.05), softGlowMat);
  featureBotLed.position.set(featureX, 2.08 - featureH / 2 + 0.03, featureZ + 0.08);
  backWallGroup.add(featureTopLed, featureBotLed);

  // Backlit Veined Marble Concierge Reception Desk (Photo 1)
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-2.55, 0, -2.55);
  root.add(deskGroup);

  const deskMarbleTex = createDeskMarbleTexture();
  const deskMarbleMat = new THREE.MeshStandardMaterial({
    map: deskMarbleTex,
    emissive: new THREE.Color('#fff1d4'),
    emissiveIntensity: 0.12,
    roughness: 0.22,
    metalness: 0.05,
  });

  // Main front counter volume
  const deskMain = new THREE.Mesh(new THREE.BoxGeometry(3.7, 1.12, 0.88), deskMarbleMat);
  deskMain.position.set(0.15, 0.64, 0);
  deskMain.castShadow = true;
  deskMain.receiveShadow = true;
  deskGroup.add(deskMain);

  // Lower stepped ADA/side wing on the left (just like Photo 1!)
  const deskStep = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.78, 0.82), deskMarbleMat);
  deskStep.position.set(-1.95, 0.45, 0.02);
  deskStep.castShadow = true;
  deskStep.receiveShadow = true;
  deskGroup.add(deskStep);

  // Recessed glowing toe-kick LED strip under the reception desk
  const deskToeKick = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.12, 0.76), warmLedMat);
  deskToeKick.position.set(0.15, 0.06, 0.02);
  deskGroup.add(deskToeKick);

  // Brass concierge bell on the counter (interactive!)
  const bellGroup = new THREE.Group();
  bellGroup.position.set(0.55, 1.2, 0.18);
  const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.022, 16), darkMetalMat);
  bellBase.position.y = 0.011;
  const bellDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.072, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    brassMat
  );
  bellDome.position.y = 0.02;
  const bellButton = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.024, 12), brassMat);
  bellButton.position.y = 0.092;
  bellGroup.add(bellBase, bellDome, bellButton);
  deskGroup.add(bellGroup);

  // Brass concierge nameplate for 皓皓兔 on the counter
  const plateCanvas = document.createElement('canvas');
  plateCanvas.width = 256;
  plateCanvas.height = 96;
  const pCtx = plateCanvas.getContext('2d')!;
  const pGrad = pCtx.createLinearGradient(0, 0, 256, 96);
  pGrad.addColorStop(0, '#2a2d34');
  pGrad.addColorStop(1, '#1d2026');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 256, 96);
  pCtx.strokeStyle = '#d8b464';
  pCtx.lineWidth = 4;
  pCtx.strokeRect(5, 5, 246, 86);
  pCtx.fillStyle = '#f8e6b8';
  pCtx.font = 'bold 34px "Noto Sans TC", "PingFang TC", sans-serif';
  pCtx.textAlign = 'center';
  pCtx.textBaseline = 'middle';
  pCtx.fillText('皓皓兔', 128, 38);
  pCtx.fillStyle = '#d8b464';
  pCtx.font = '600 15px "Helvetica Neue", Arial, sans-serif';
  pCtx.fillText('256 RECEPTION', 128, 70);
  const plateTex = new THREE.CanvasTexture(plateCanvas);
  plateTex.colorSpace = THREE.SRGBColorSpace;
  const nameplateGroup = new THREE.Group();
  nameplateGroup.position.set(0.18, 1.26, 0.25);
  nameplateGroup.rotation.x = -0.22;
  const plateBlock = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.035), brassMat);
  const plateFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.125),
    new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35, metalness: 0.2 })
  );
  plateFace.position.z = 0.019;
  nameplateGroup.add(plateBlock, plateFace);
  deskGroup.add(nameplateGroup);

  // Cozy concierge step stool behind the desk so 皓皓兔's face & seasonal outfit are clearly visible
  const stoolX = -2.15;
  const stoolZ = -3.62;
  const stoolHeight = 0.38;
  const stoolGroup = new THREE.Group();
  stoolGroup.position.set(stoolX, 0, stoolZ);
  const stoolTopMat = new THREE.MeshStandardMaterial({ color: '#5c4330', roughness: 0.52 });
  const stoolTop = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.06, 0.62), stoolTopMat);
  stoolTop.position.y = stoolHeight - 0.03;
  stoolTop.castShadow = true;
  stoolTop.receiveShadow = true;
  stoolGroup.add(stoolTop);
  const stoolTrim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.025, 0.64), brassMat);
  stoolTrim.position.y = stoolHeight - 0.065;
  stoolGroup.add(stoolTrim);
  const stoolLegGeo = new THREE.CylinderGeometry(0.028, 0.024, stoolHeight - 0.06, 10);
  for (const lx of [-0.34, 0.34]) {
    for (const lz of [-0.24, 0.24]) {
      const leg = new THREE.Mesh(stoolLegGeo, darkMetalMat);
      leg.position.set(lx, (stoolHeight - 0.06) / 2, lz);
      stoolGroup.add(leg);
    }
  }
  root.add(stoolGroup);

  // 皓皓兔 & 哥哥兔 — borrowed directly from real village RabbitActors on lobby entry (zero clones!)
  let receptionistSeason: ReceptionistSeason = getDefaultReceptionistSeason();

  interface BorrowedLobbyActor {
    actor: RabbitActor;
    pos: THREE.Vector3;
    rot: THREE.Euler;
    visible: boolean;
  }
  let haohaoBorrowed: BorrowedLobbyActor | null = null;
  let gegeBorrowed: BorrowedLobbyActor | null = null;

  const isBorrowableForLobby = (actor: RabbitActor): boolean =>
    !actor.isNpcDriving && !actor.isNpcBiking && !actor.isOnBus && !actor.isOnOutdoorRide;

  // 梁敏嬋 (Founder Leung) occasionally visits 256 reception to chat with 皓皓兔 & pick up a parcel!
  const leungVisitor = new FounderLeungDoll();
  leungVisitor.root.position.set(-1.12, 0, -1.52);
  leungVisitor.root.rotation.set(0, Math.PI * 0.82, 0); // Facing 皓皓兔 behind the desk
  leungVisitor.root.visible = false;
  root.add(leungVisitor.root);

  // Cute wooden straw broom temporarily attached to real 哥哥兔 when cleaning 256 reception!
  const gegeBroomGroup = new THREE.Group();
  const broomHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 1.08, 8),
    new THREE.MeshStandardMaterial({ color: '#9e7247', roughness: 0.72 })
  );
  broomHandle.position.y = 0.56;
  const broomCollar = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.06, 0.06),
    new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.78 })
  );
  broomCollar.position.y = 0.14;
  const broomBristles = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.17, 0.075),
    new THREE.MeshStandardMaterial({ color: '#d8b464', roughness: 0.92 })
  );
  broomBristles.position.y = 0.05;
  gegeBroomGroup.add(broomHandle, broomCollar, broomBristles);
  gegeBroomGroup.position.set(0.24, 0.08, 0.28);
  gegeBroomGroup.rotation.x = 0.34;
  gegeBroomGroup.visible = false;

  const GEGE_BULLY_HAOHAO_CHAT: Record<
    'zh-TW' | 'en',
    Array<{ speaker: 'gege' | 'haohao'; text: string; ringBell?: boolean }>
  > = {
    'zh-TW': [
      { speaker: 'gege', text: '叮叮叮叮叮！細佬你企喺張矮凳度返工好搞笑呀～ 😜🔔', ringBell: true },
      { speaker: 'haohao', text: '哥哥唔好再亂撳個前台鐘啦！我返緊兼職呀！😤🔔' },
      { speaker: 'gege', text: '借你件衫睇下啫～順便檢查下你有冇喺櫃檯偷藏紅蘿蔔乾！😏🥕' },
      { speaker: 'haohao', text: '喂！唔好扯我耳仔呀！陣間我同媽咪同表親創村大佬告狀㗎！😫🐰' },
      { speaker: 'gege', text: '哈哈好啦好啦唔蝦你啦……先怪！叮多最後一下！😜🔔', ringBell: true },
      { speaker: 'haohao', text: '哼！哥哥最曳㗎啦！有訪客喺度唔好失禮 256 前台呀！😠🏢' },
    ],
    en: [
      { speaker: 'gege', text: 'Ding-ding-ding! Little bro, you look so funny standing on that step stool~ 😜🔔', ringBell: true },
      { speaker: 'haohao', text: 'Stop spamming the reception bell, big bro! I’m on duty here! 😤🔔' },
      { speaker: 'gege', text: 'Let me check if you’re hiding dried carrots behind the counter~ 😏🥕' },
      { speaker: 'haohao', text: 'Hey! Stop tugging my ears! I’m telling Mom and cousin Founder Wang! 😫🐰' },
      { speaker: 'gege', text: 'Haha fine, I’ll behave… NOT! One last ding! 😜🔔', ringBell: true },
      { speaker: 'haohao', text: 'Hmph! Big bro is such a tease! Don’t embarrass 256 Reception in front of guests! 😠🏢' },
    ],
  };

  const GEGE_CLEAN_LOBBY_CHAT: Record<
    'zh-TW' | 'en',
    Array<{ speaker: 'gege' | 'haohao'; text: string }>
  > = {
    'zh-TW': [
      { speaker: 'gege', text: '掃掃掃～今日輪到哥哥幫 256 Reception 打掃雲石地！🧹✨' },
      { speaker: 'haohao', text: '多謝哥哥幫手打掃大堂～不過唔好掃到我隻鞋呀！🐰🧹' },
      { speaker: 'gege', text: '邊個兔仔留低咁多紅蘿蔔碎喺大堂呀？哥哥幫你擦到反光！🧹💦' },
      { speaker: 'haohao', text: '哥哥其實好錫我㗎，掃完一陣請你飲紅蘿蔔茶～ ☕💛' },
      { speaker: 'gege', text: '打掃完 256 前台，一陣仲要去 10/F 兼職做壽司師傅添！🧹🍣' },
    ],
    en: [
      { speaker: 'gege', text: 'Sweep, sweep~ Big bro is on 256 Reception cleaning duty today! 🧹✨' },
      { speaker: 'haohao', text: 'Thanks for cleaning the lobby, big bro~ just don’t sweep my toes! 🐰🧹' },
      { speaker: 'gege', text: 'Who dropped carrot crumbs on the marble floor? Gotta polish it till it shines! 🧹💦' },
      { speaker: 'haohao', text: 'Big bro really cares about me~ I’ll treat you to carrot tea after! ☕💛' },
      { speaker: 'gege', text: 'Right after sweeping 256 Reception, I’ve got my part-time sushi chef shift on 10/F! 🧹🍣' },
    ],
  };

  // Cute cardboard parcel box placed on the reception counter when 梁敏嬋 is picking up her parcel
  const parcelGroup = new THREE.Group();
  parcelGroup.position.set(1.02, 1.32, 0.08);
  const parcelBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.24, 0.26),
    new THREE.MeshStandardMaterial({ color: '#c89b65', roughness: 0.86 })
  );
  parcelBox.castShadow = true;
  const parcelTape = new THREE.Mesh(
    new THREE.BoxGeometry(0.328, 0.246, 0.055),
    new THREE.MeshStandardMaterial({ color: '#e6cf9f', roughness: 0.62 })
  );
  const parcelLabel = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.07, 0.008),
    new THREE.MeshStandardMaterial({ color: '#fffdf8', roughness: 0.5 })
  );
  parcelLabel.position.set(-0.04, 0.03, 0.132);
  parcelGroup.add(parcelBox, parcelTape, parcelLabel);
  parcelGroup.visible = false;
  deskGroup.add(parcelGroup);

  const LEUNG_PARCEL_CHAT: Record<'zh-TW' | 'en', Array<{ speaker: 'leung' | 'haohao'; text: string }>> = {
    'zh-TW': [
      { speaker: 'leung', text: '皓皓兔～唔該幫我拎返個 256 包裹呀！📦✨' },
      { speaker: 'haohao', text: '敏嬋姐姐嚟啦！幫你留好咗喺櫃檯最安全嘅位～ 🐰📦' },
      { speaker: 'leung', text: '多謝你呀皓皓兔！你媽咪同哥哥最近好唔好呀？💛' },
      { speaker: 'haohao', text: '全部都好好呀！返去記得同表親創村大佬問好呀～ 👑✨' },
      { speaker: 'leung', text: '哈哈好呀，話說你兼職真係次次都見到你咁勤力～ 😂💼' },
      { speaker: 'haohao', text: '守好 256 Residence 前台係我嘅使命嘛！🔔🐰' },
    ],
    en: [
      { speaker: 'leung', text: 'Hi HaoHao~ Could I pick up my 256 parcel please? 📦✨' },
      { speaker: 'haohao', text: 'Welcome Man Sim! I kept your parcel super safe right at the desk~ 🐰📦' },
      { speaker: 'leung', text: 'Thank you HaoHao! How are your mom and brother doing lately? 💛' },
      { speaker: 'haohao', text: 'They’re all great! Please say hi to Founder Wang for us~ 👑✨' },
      { speaker: 'leung', text: 'Haha will do! For a part-timer you’re truly always here working hard~ 😂💼' },
      { speaker: 'haohao', text: 'Guarding 256 Residence Reception is my proud mission! 🔔🐰' },
    ],
  };

  // Sleek concierge computer monitor + floral orchid pot on desk
  const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.12), darkMetalMat);
  monitorStand.position.set(-0.55, 1.28, -0.18);
  const monitorScreen = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.04), darkMetalMat);
  monitorScreen.position.set(-0.55, 1.46, -0.18);
  const screenGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.28),
    new THREE.MeshBasicMaterial({ color: '#cce4ff' })
  );
  screenGlow.position.set(-0.55, 1.46, -0.205);
  screenGlow.rotation.y = Math.PI;
  deskGroup.add(monitorStand, monitorScreen, screenGlow);

  // Small decorative orchid plant on right side of reception desk
  const deskVase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.24, 14), brassMat);
  deskVase.position.set(1.5, 1.32, -0.05);
  deskGroup.add(deskVase);
  const orchidLeafMat = new THREE.MeshStandardMaterial({ color: '#3b6c46', roughness: 0.72 });
  const orchidBloomMat = new THREE.MeshStandardMaterial({ color: '#fffdf9', roughness: 0.45 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), orchidLeafMat);
    leaf.scale.set(0.55, 1.35, 0.25);
    leaf.position.set(1.5 + Math.cos(a) * 0.08, 1.48, -0.05 + Math.sin(a) * 0.08);
    leaf.rotation.z = Math.cos(a) * 0.4;
    deskGroup.add(leaf);
  }
  for (let b = 0; b < 5; b++) {
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), orchidBloomMat);
    bloom.position.set(1.5 + (b - 2) * 0.05, 1.66 + Math.sin(b * 1.1) * 0.07, -0.05 + (b % 2) * 0.05);
    deskGroup.add(bloom);
  }

  // =========================================================================
  // 3. ARCHITECTURAL PILLARS & ROUND COLUMNS (Photos 1, 2, 3)
  // =========================================================================
  // Prominent square matte-grey pillar separating reception & lounge (Photo 1 & 2)
  const mainPillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, roomH, 0.95), pillarMat);
  mainPillar.position.set(0.65, roomH / 2, -2.15);
  mainPillar.castShadow = true;
  mainPillar.receiveShadow = true;
  root.add(mainPillar);

  // Second square architectural pillar in the lounge zone (Photo 2 & 3)
  const loungePillar = new THREE.Mesh(new THREE.BoxGeometry(0.76, roomH, 0.76), pillarMat);
  loungePillar.position.set(4.15, roomH / 2, -2.55);
  loungePillar.castShadow = true;
  loungePillar.receiveShadow = true;
  root.add(loungePillar);

  // Two smooth round white architectural columns near the entrance side (Photo 1 & 2)
  const roundColGeo = new THREE.CylinderGeometry(0.42, 0.42, roomH, 24);
  for (const [cx, cz] of [
    [-5.8, 3.6],
    [5.8, 3.6],
  ]) {
    const col = new THREE.Mesh(roundColGeo, whiteColMat);
    col.position.set(cx, roomH / 2, cz);
    col.castShadow = true;
    col.receiveShadow = true;
    root.add(col);
  }

  // =========================================================================
  // 4. RECESSED SLATTED CEILING WITH LINEAR LED STRIPS & MULTI-RING CHANDELIER
  // =========================================================================
  // Perimeter ceiling plane
  const ceilingSlab = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.2, 0.18, roomD + 0.2), ceilingWhiteMat);
  ceilingSlab.position.set(0, roomH + 0.09, 0);
  ceilingGroup.add(ceilingSlab);

  // Helper to build a recessed navy-trimmed slatted baffle ceiling coffer with linear LED strips
  const addSlattedCoffer = (
    cx: number,
    cz: number,
    cw: number,
    cd: number,
    slatsAlongZ: boolean
  ): void => {
    const coffer = new THREE.Group();
    coffer.position.set(cx, roomH - 0.08, cz);

    // Deep navy blue recessed backing / cove trim
    const backing = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.24, 0.14, cd + 0.24), ceilingNavyCoveMat);
    backing.position.y = 0.04;
    coffer.add(backing);

    // Parallel champagne-taupe timber/metal slats
    const spacing = 0.24;
    if (slatsAlongZ) {
      const count = Math.floor(cw / spacing);
      const slatGeo = new THREE.BoxGeometry(0.075, 0.16, cd - 0.08);
      for (let i = 0; i <= count; i++) {
        const sx = -cw / 2 + i * spacing;
        const slat = new THREE.Mesh(slatGeo, slatMat);
        slat.position.set(sx, -0.02, 0);
        coffer.add(slat);
      }
      // Two sleek linear warm LED strips integrated between slats
      for (const lx of [-cw * 0.28, cw * 0.28]) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, cd - 0.28), warmLedMat);
        led.position.set(lx, -0.05, 0);
        coffer.add(led);
      }
    } else {
      const count = Math.floor(cd / spacing);
      const slatGeo = new THREE.BoxGeometry(cw - 0.08, 0.16, 0.075);
      for (let i = 0; i <= count; i++) {
        const sz = -cd / 2 + i * spacing;
        const slat = new THREE.Mesh(slatGeo, slatMat);
        slat.position.set(0, -0.02, sz);
        coffer.add(slat);
      }
      for (const lz of [-cd * 0.26, cd * 0.26]) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.28, 0.04, 0.06), warmLedMat);
        led.position.set(0, -0.05, lz);
        coffer.add(led);
      }
    }

    ceilingGroup.add(coffer);
  };

  // Reception zone slatted coffer (left) + Lounge zone slatted coffer (right)
  addSlattedCoffer(-3.4, -0.8, 5.8, 6.2, false);
  addSlattedCoffer(3.6, -0.4, 5.6, 6.6, false);

  // Iconic Cascading Multi-Ring Suspended LED Chandelier above Reception Desk (Photo 1)
  const chandelierGroup = new THREE.Group();
  chandelierGroup.position.set(-2.35, roomH - 0.18, -1.65);
  ceilingGroup.add(chandelierGroup);

  const ringSpecs: Array<{ x: number; y: number; z: number; r: number }> = [
    { x: -0.62, y: -0.55, z: 0.35, r: 0.44 },
    { x: 0.15, y: -0.68, z: -0.15, r: 0.52 },
    { x: 0.72, y: -0.85, z: 0.28, r: 0.38 },
    { x: -0.18, y: -0.98, z: 0.58, r: 0.48 },
    { x: 0.32, y: -1.14, z: 0.1, r: 0.36 },
    { x: -0.78, y: -1.24, z: -0.18, r: 0.34 },
    { x: 0.88, y: -0.62, z: -0.42, r: 0.32 },
  ];
  const wireMat = new THREE.MeshBasicMaterial({ color: '#c8c4bc' });
  const ringGlowMats: THREE.MeshStandardMaterial[] = [];

  for (const spec of ringSpecs) {
    const rMat = new THREE.MeshStandardMaterial({
      color: '#fff6e0',
      emissive: '#ffdf9a',
      emissiveIntensity: 1.25,
      metalness: 0.35,
      roughness: 0.22,
    });
    ringGlowMats.push(rMat);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(spec.r, 0.022, 10, 32), rMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(spec.x, spec.y, spec.z);
    chandelierGroup.add(ring);

    // Outer thin dark-bronze/champagne rim around each ring
    const outerRim = new THREE.Mesh(
      new THREE.TorusGeometry(spec.r + 0.015, 0.014, 8, 32),
      brassMat
    );
    outerRim.rotation.x = Math.PI / 2;
    outerRim.position.set(spec.x, spec.y + 0.012, spec.z);
    chandelierGroup.add(outerRim);

    // Thin suspension wires up to the ceiling
    const wireLen = Math.abs(spec.y);
    for (let wIdx = 0; wIdx < 2; wIdx++) {
      const ang = wIdx * Math.PI + 0.4;
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, wireLen, 4), wireMat);
      wire.position.set(
        spec.x + Math.cos(ang) * spec.r * 0.85,
        spec.y / 2,
        spec.z + Math.sin(ang) * spec.r * 0.85
      );
      chandelierGroup.add(wire);
    }
  }

  // =========================================================================
  // 5. ABSTRACT SWIRL ARTWORKS & WARM VERTICAL WALL SCONCES (Photos 2 & 3)
  // =========================================================================
  const addFramedArtwork = (
    parentGroup: THREE.Group,
    x: number,
    y: number,
    z: number,
    rotY: number,
    seed: number
  ): void => {
    const artGroup = new THREE.Group();
    artGroup.position.set(x, y, z);
    artGroup.rotation.y = rotY;

    const canvasMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 2.15, 0.07),
      new THREE.MeshStandardMaterial({
        map: createAbstractArtworkTexture(seed),
        roughness: 0.55,
      })
    );
    artGroup.add(canvasMesh);

    // Flanking warm vertical architectural wall sconces (Photo 3)
    for (const sx of [-1.42, 1.42]) {
      const sconceBack = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.05), brassMat);
      sconceBack.position.set(sx, 0.15, 0.02);
      const sconceGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.06), warmLedMat);
      sconceGlass.position.set(sx, 0.15, 0.05);
      artGroup.add(sconceBack, sconceGlass);
    }

    parentGroup.add(artGroup);
  };

  // Back-right lounge wall artwork + Right wall artwork
  addFramedArtwork(backWallGroup, 3.65, 2.25, -roomD / 2 + 0.18, 0, 25611);
  addFramedArtwork(rightWallGroup, roomW / 2 - 0.18, 2.25, 0.35, -Math.PI / 2, 25612);

  // =========================================================================
  // 6. LUXURY LOUNGE SEATING AREAS (Cream Sofas, Navy Pillows, Brass Tables & Orchids)
  // =========================================================================
  const addModernSofa = (
    x: number,
    z: number,
    rotY: number,
    width: number,
    isNavy = false
  ): void => {
    const sofa = new THREE.Group();
    sofa.position.set(x, 0, z);
    sofa.rotation.y = rotY;
    const bodyMat = isNavy ? navyVelvetMat : creamSofaMat;

    // Base seat cushion
    const seat = new THREE.Mesh(new THREE.BoxGeometry(width, 0.34, 0.88), bodyMat);
    seat.position.set(0, 0.27, 0.04);
    seat.castShadow = true;
    seat.receiveShadow = true;
    sofa.add(seat);

    // Backrest
    const back = new THREE.Mesh(new THREE.BoxGeometry(width, 0.62, 0.2), bodyMat);
    back.position.set(0, 0.56, -0.34);
    back.castShadow = true;
    sofa.add(back);

    // Sleek armrests
    for (const ax of [-width / 2 + 0.1, width / 2 - 0.1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.52, 0.88), bodyMat);
      arm.position.set(ax, 0.42, 0.02);
      arm.castShadow = true;
      sofa.add(arm);
    }

    // Tapered dark brass/espresso legs
    const legGeo = new THREE.CylinderGeometry(0.028, 0.02, 0.12, 8);
    for (const lx of [-width / 2 + 0.16, width / 2 - 0.16]) {
      for (const lz of [-0.32, 0.36]) {
        const leg = new THREE.Mesh(legGeo, darkMetalMat);
        leg.position.set(lx, 0.06, lz);
        sofa.add(leg);
      }
    }

    // Accent throw pillows (navy + light cream, just like Photos 2 & 3!)
    const pillowGeo = new THREE.BoxGeometry(0.32, 0.32, 0.11);
    const pillowConfigs =
      width > 1.7
        ? [
            { px: -width * 0.34, mat: navyVelvetMat, rz: 0.12 },
            { px: -width * 0.12, mat: lightPillowMat, rz: -0.06 },
            { px: width * 0.12, mat: lightPillowMat, rz: 0.06 },
            { px: width * 0.34, mat: navyVelvetMat, rz: -0.12 },
          ]
        : [{ px: 0, mat: isNavy ? lightPillowMat : navyVelvetMat, rz: 0.05 }];

    for (const p of pillowConfigs) {
      const pillow = new THREE.Mesh(pillowGeo, p.mat);
      pillow.position.set(p.px, 0.58, -0.18);
      pillow.rotation.x = -0.22;
      pillow.rotation.z = p.rz;
      pillow.castShadow = true;
      sofa.add(pillow);
    }

    root.add(sofa);
  };

  // Primary Lounge Sofa (interactive seat!) facing the center lounge coffee tables
  const primarySofaX = 1.95;
  const primarySofaZ = -0.35;
  const primarySofaRotY = Math.PI * 0.35;
  addModernSofa(primarySofaX, primarySofaZ, primarySofaRotY, 2.25, false);

  // Second Cream Sofa opposite it (Photo 2 & 3)
  const secondSofaX = 4.85;
  const secondSofaZ = 1.35;
  const secondSofaRotY = -Math.PI * 0.72;
  addModernSofa(secondSofaX, secondSofaZ, secondSofaRotY, 2.15, false);

  // 中東油王兔 (芥花籽油王 & 花生油王) — occasionally lounging side-by-side on the 256 lobby cream sofa!
  const canolaSofaDoll = new RabbitDoll(CANOLA_OIL_KING_CONFIG);
  const peanutSofaDoll = new RabbitDoll(PEANUT_OIL_KING_CONFIG);
  canolaSofaDoll.setSelected(false);
  peanutSofaDoll.setSelected(false);
  const sofaRightX = Math.cos(secondSofaRotY);
  const sofaRightZ = -Math.sin(secondSofaRotY);
  const sofaFwdX = Math.sin(secondSofaRotY);
  const sofaFwdZ = Math.cos(secondSofaRotY);
  canolaSofaDoll.root.position.set(
    secondSofaX + sofaFwdX * 0.12 - sofaRightX * 0.44,
    0.44 - canolaSofaDoll.getSeatedRootOffset(),
    secondSofaZ + sofaFwdZ * 0.12 - sofaRightZ * 0.44
  );
  canolaSofaDoll.root.rotation.set(0, secondSofaRotY + 0.12, 0);
  canolaSofaDoll.root.visible = false;
  root.add(canolaSofaDoll.root);

  peanutSofaDoll.root.position.set(
    secondSofaX + sofaFwdX * 0.12 + sofaRightX * 0.44,
    0.44 - peanutSofaDoll.getSeatedRootOffset(),
    secondSofaZ + sofaFwdZ * 0.12 + sofaRightZ * 0.44
  );
  peanutSofaDoll.root.rotation.set(0, secondSofaRotY - 0.12, 0);
  peanutSofaDoll.root.visible = false;
  root.add(peanutSofaDoll.root);

  const canolaSofaCloud = new DialogueCloud(
    'canolaOilKing',
    CANOLA_OIL_KING_CONFIG.capeColor ?? '#c41e18',
    CANOLA_OIL_KING_CONFIG.scale ?? 0.92,
    2562
  );
  canolaSofaCloud.setAutoChatter(false);
  canolaSofaDoll.root.add(canolaSofaCloud.sprite);

  const peanutSofaCloud = new DialogueCloud(
    'peanutOilKing',
    PEANUT_OIL_KING_CONFIG.capeColor ?? '#c81b1a',
    PEANUT_OIL_KING_CONFIG.scale ?? 0.94,
    2563
  );
  peanutSofaCloud.setAutoChatter(false);
  peanutSofaDoll.root.add(peanutSofaCloud.sprite);

  const OIL_KINGS_LOBBY_CHAT: Record<
    'zh-TW' | 'en',
    Array<{ speaker: 'canola' | 'peanut'; text: string }>
  > = {
    'zh-TW': [
      { speaker: 'canola', text: '256 大堂張雲石梳化幾氣派喎，不如我哋買起成棟大廈？👑🛢️' },
      { speaker: 'peanut', text: '好提議！我出十萬桶特級花生油，你出十萬桶芥花籽油！💰🥜' },
      { speaker: 'canola', text: '哈比比～芥花籽油清淡健康，炒菜炸紅蘿蔔都一流！✨🛢️' },
      { speaker: 'peanut', text: '唓，梗係我啲古法壓榨花生油先夠香啦！聞下都流口水～ 🥜👑' },
      { speaker: 'canola', text: '坐完大堂梳化一陣上 9/F 中東餐廳飲薄荷茶食烤肉啦！🫖🍢' },
      { speaker: 'peanut', text: '包場！今日 9/F 中東餐廳所有薄荷茶我花生油王請晒！💸👑' },
    ],
    en: [
      { speaker: 'canola', text: 'This 256 Lobby sofa is so plush—shall we buy the whole tower? 👑🛢️' },
      { speaker: 'peanut', text: 'Deal! I’ll put up 100,000 barrels of premium peanut oil! 💰🥜' },
      { speaker: 'canola', text: 'Habibi~ Canola oil is light, golden, and healthy for crispy carrots! ✨🛢️' },
      { speaker: 'peanut', text: 'Please, nothing beats the rich aroma of my cold-pressed peanut oil! 🥜👑' },
      { speaker: 'canola', text: 'After lounging here, let’s head up to 9/F Middle Eastern Restaurant for mint tea! 🫖🍢' },
      { speaker: 'peanut', text: 'Book the whole floor! Mint tea and kebabs are on Peanut Oil King today! 💸👑' },
    ],
  };

  // Pair of Cream Swivel Armchairs near the back artwork (Photo 3)
  addModernSofa(2.45, -3.55, 0.18, 0.96, false);
  addModernSofa(5.35, -2.15, -Math.PI * 0.45, 0.96, true); // Navy accent armchair!

  // =========================================================================
  // 6b. GALLERY BRONZE SCULPTURE ON WHITE PLINTH (Expanded Right Lounge Side!)
  // Dramatic outstretched-arms balance bronze statue from the user's photo
  // =========================================================================
  const statueX = 11.4;
  const statueZ = 0.25;
  const statueGroup = new THREE.Group();
  statueGroup.position.set(statueX, 0, statueZ);
  statueGroup.rotation.y = -Math.PI / 2; // Facing west toward the sofas & lobby center
  root.add(statueGroup);

  // Extra warm wing ceiling lights for the ultra-wide 33.8m grand lobby
  const westWingLight = new THREE.PointLight('#fff0d6', 1.4, 16, 1.5);
  westWingLight.position.set(-11.5, 4.1, 0);
  const eastWingLight = new THREE.PointLight('#fff0d6', 1.4, 16, 1.5);
  eastWingLight.position.set(11.5, 4.1, 0);
  root.add(westWingLight, eastWingLight);

  const plinthMat = new THREE.MeshStandardMaterial({ color: '#ecebe7', roughness: 0.78 });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: '#4a3d2d',
    metalness: 0.78,
    roughness: 0.34,
  });

  // Tall matte off-white gallery pedestal
  const plinthH = 1.32;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.04, plinthH, 0.74), plinthMat);
  plinth.position.y = plinthH / 2;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  statueGroup.add(plinth);

  // Bronze balance sculpture perched on top of the plinth
  const sc = new THREE.Group();
  sc.position.set(0, plinthH, 0);
  statueGroup.add(sc);

  // Folded / crossed kneeling legs at base
  const leftThigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.36, 8, 12), bronzeMat);
  leftThigh.rotation.z = Math.PI * 0.42;
  leftThigh.rotation.y = 0.22;
  leftThigh.position.set(-0.22, 0.1, 0.04);
  const rightThigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 8, 12), bronzeMat);
  rightThigh.rotation.z = -Math.PI * 0.36;
  rightThigh.rotation.x = 0.38;
  rightThigh.position.set(0.14, 0.14, 0.08);
  const foldedShin = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.32, 8, 12), bronzeMat);
  foldedShin.rotation.z = Math.PI * 0.48;
  foldedShin.position.set(0.06, 0.06, -0.06);
  sc.add(leftThigh, rightThigh, foldedShin);

  // Sculpted athletic torso leaning forward + broad shoulders
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.34, 10, 14), bronzeMat);
  torso.position.set(0, 0.42, 0.04);
  torso.rotation.x = 0.34;
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.38, 8, 12), bronzeMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.set(0, 0.62, 0.12);
  // Bowed head tucked downward between the shoulders
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), bronzeMat);
  head.position.set(0, 0.56, 0.25);
  sc.add(torso, shoulders, head);

  // Both arms stretched straight out horizontally like wide eagle wings!
  for (const side of [-1, 1]) {
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.38, 8, 12), bronzeMat);
    upperArm.rotation.z = Math.PI / 2;
    upperArm.position.set(side * 0.38, 0.62, 0.12);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.36, 8, 12), bronzeMat);
    forearm.rotation.z = Math.PI / 2 - side * 0.05;
    forearm.position.set(side * 0.74, 0.61, 0.12);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.065), bronzeMat);
    hand.position.set(side * 0.96, 0.6, 0.12);
    sc.add(upperArm, forearm, hand);
  }
  sc.traverse((obj) => {
    if (obj instanceof THREE.Mesh) obj.castShadow = true;
  });

  // Subtle warm gallery downlight highlighting the bronze sculpture
  const statueLight = new THREE.PointLight('#ffe8be', 1.25, 5.5, 2);
  statueLight.position.set(statueX - 0.55, 3.6, statueZ);
  root.add(statueLight);

  // Round Marble-Top Brass Pedestal Coffee Tables with Brass Bowl, Art Book & White Orchids
  const addCoffeeTable = (
    x: number,
    z: number,
    radius: number,
    height: number,
    decor: 'bowl' | 'orchid'
  ): void => {
    const tbl = new THREE.Group();
    tbl.position.set(x, 0, z);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.48, radius * 0.52, 0.04, 24), brassMat);
    base.position.y = 0.02;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, height - 0.06, 16), brassMat);
    stem.position.y = height / 2;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.045, 28), marbleTableTopMat);
    top.position.y = height;
    top.castShadow = true;
    top.receiveShadow = true;
    tbl.add(base, stem, top);

    if (decor === 'bowl') {
      // Sculptural brushed gold bowl + hardcover coffee-table book (Photo 2 & 3!)
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.045, 0.28),
        new THREE.MeshStandardMaterial({ color: '#2b323d', roughness: 0.65 })
      );
      book.position.set(-0.1, height + 0.045, 0.12);
      book.rotation.y = 0.25;
      const bowl = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, Math.PI * 0.22, Math.PI * 0.78),
        brassMat
      );
      bowl.scale.set(1, 0.78, 1);
      bowl.position.set(0.14, height + 0.13, -0.06);
      tbl.add(book, bowl);
    } else {
      // White Phalaenopsis orchid centerpiece in dark bronze pot (Photo 2 & 3!)
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.18, 16), darkMetalMat);
      pot.position.y = height + 0.11;
      tbl.add(pot);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), orchidLeafMat);
        leaf.scale.set(0.5, 1.3, 0.25);
        leaf.position.set(Math.cos(a) * 0.1, height + 0.24, Math.sin(a) * 0.1);
        leaf.rotation.z = Math.cos(a) * 0.45;
        tbl.add(leaf);
      }
      for (let b = 0; b < 8; b++) {
        const ang = (b / 8) * Math.PI * 2;
        const r = 0.06 + (b % 2) * 0.09;
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), orchidBloomMat);
        bloom.position.set(Math.cos(ang) * r, height + 0.36 + (b % 3) * 0.08, Math.sin(ang) * r);
        tbl.add(bloom);
      }
    }

    root.add(tbl);
  };

  addCoffeeTable(3.55, 0.35, 0.56, 0.44, 'bowl');
  addCoffeeTable(4.25, -0.58, 0.46, 0.38, 'orchid');

  // =========================================================================
  // 7. RESIDENTIAL ELEVATOR BAY ON LEFT WALL (-X)
  // =========================================================================
  const elevGroup = new THREE.Group();
  elevGroup.position.set(-roomW / 2 + 0.18, 0, 0.85);
  elevGroup.rotation.y = Math.PI / 2;
  leftWallGroup.add(elevGroup);

  // Brushed bronze-champagne elevator surround + double steel doors
  const elevSurround = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.65, 0.14), brassMat);
  elevSurround.position.set(0, 1.325, 0);
  elevGroup.add(elevSurround);

  for (const dx of [-0.51, 0.51]) {
    const eDoor = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.42, 0.08), steelMat);
    eDoor.position.set(dx, 1.21, 0.06);
    elevGroup.add(eDoor);
  }
  const eSeam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.42, 0.09), darkMetalMat);
  eSeam.position.set(0, 1.21, 0.065);
  elevGroup.add(eSeam);

  // Illuminated floor indicator ("G") above elevator doors
  const indBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.06), darkMetalMat);
  indBox.position.set(0, 2.86, 0.04);
  const indGlow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.07), warmLedMat);
  indGlow.position.set(0, 2.86, 0.045);
  elevGroup.add(indBox, indGlow);

  // =========================================================================
  // 8. CHARCOAL ENTRANCE EXIT MAT & STAINLESS INTERCOM PEDESTAL (Photos 1 & 2)
  // =========================================================================
  const doorMatW = 2.6;
  const doorMatD = 1.45;
  const doorPos = new THREE.Vector3(0, 0, roomD / 2 - 1.15);

  const exitMatMesh = new THREE.Mesh(
    new THREE.BoxGeometry(doorMatW, 0.035, doorMatD),
    new THREE.MeshStandardMaterial({
      map: createEntranceMatTexture(),
      roughness: 0.94,
    })
  );
  exitMatMesh.position.set(doorPos.x, 0.018, doorPos.z);
  exitMatMesh.receiveShadow = true;
  root.add(exitMatMesh);

  // Brushed stainless-steel access / intercom pedestal right beside entrance mat (Photo 1 & 2!)
  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.set(1.62, 0, roomD / 2 - 1.35);
  root.add(pedestalGroup);

  const pedBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.28, 0.42), steelMat);
  pedBody.position.y = 0.64;
  pedBody.castShadow = true;
  const pedPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.48, 0.24), darkMetalMat);
  pedPanel.position.set(-0.11, 0.92, 0);
  const pedStatusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.04, 0.06),
    new THREE.MeshStandardMaterial({
      color: '#88ffbe',
      emissive: '#3be882',
      emissiveIntensity: 1.2,
    })
  );
  pedStatusLed.position.set(-0.12, 1.06, 0);
  pedestalGroup.add(pedBody, pedPanel, pedStatusLed);

  // =========================================================================
  // 9. BRIGHT LUXURY LOBBY LIGHTING
  // =========================================================================
  const ambientLight = new THREE.HemisphereLight('#fffbf2', '#d8cab4', 1.15);
  root.add(ambientLight);

  const receptionLight = addIndoorShadowSpotLight(
    root,
    '#ffe8be',
    2.6,
    16,
    1.25,
    [-2.35, 3.85, -1.65],
    [-2.35, 0, -1.65]
  );

  const loungeLight = new THREE.PointLight('#fff0d2', 2.2, 15, 1.3);
  loungeLight.position.set(3.4, 3.8, 0.2);
  root.add(loungeLight);

  const entranceLight = new THREE.PointLight('#f5f7ff', 1.4, 12, 1.35);
  entranceLight.position.set(0, 3.6, 3.4);
  root.add(entranceLight);

  // =========================================================================
  // 10. COLLIDERS & INTERACTION SPOTS
  // =========================================================================
  const colliders: CircleCollider[] = [
    // Reception desk footprint
    { x: -3.65, z: -2.55, radius: 0.72 },
    { x: -2.4, z: -2.55, radius: 0.78 },
    { x: -1.15, z: -2.55, radius: 0.72 },
    // 皓皓兔 concierge station behind the desk
    { x: stoolX, z: stoolZ, radius: 0.48 },
    // Structural pillars & round columns
    { x: 0.65, z: -2.15, radius: 0.68 },
    { x: 4.15, z: -2.55, radius: 0.58 },
    { x: -5.8, z: 3.6, radius: 0.52 },
    { x: 5.8, z: 3.6, radius: 0.52 },
    // Entrance intercom pedestal
    { x: 1.62, z: roomD / 2 - 1.35, radius: 0.36 },
    // Lounge sofas & armchairs
    { x: primarySofaX, z: primarySofaZ, radius: 1.05 },
    { x: 4.85, z: 1.35, radius: 1.05 },
    { x: 2.45, z: -3.55, radius: 0.62 },
    { x: 5.35, z: -2.15, radius: 0.62 },
    // Coffee tables
    { x: 3.55, z: 0.35, radius: 0.62 },
    { x: 4.25, z: -0.58, radius: 0.52 },
    // Gallery bronze sculpture plinth
    { x: statueX, z: statueZ, radius: 0.85 },
  ];

  // Interaction spots
  const receptionSpot = new THREE.Vector3(-2.15, 0, -1.25);
  const elevatorSpot = new THREE.Vector3(-roomW / 2 + 1.35, 0, 0.85);
  const loungeSofaSpot = new THREE.Vector3(2.85, 0, 0.15);
  const statueSpot = new THREE.Vector3(statueX - 1.38, 0, statueZ);
  const loungeSeatSurface = new THREE.Vector3(primarySofaX + 0.12, 0.44, primarySofaZ + 0.05);
  const loungeSeatYaw = primarySofaRotY;
  const loungeNpcSeatSurface = new THREE.Vector3(
    secondSofaX + Math.sin(secondSofaRotY) * 0.12,
    0.44,
    secondSofaZ + Math.cos(secondSofaRotY) * 0.12
  );
  const loungeNpcSeatYaw = secondSofaRotY;
  // Lying-down sleep surface along the second cream sofa (for 訓覺兔!)
  const loungeNpcSleepSurface = new THREE.Vector3(
    secondSofaX + Math.sin(secondSofaRotY) * 0.06,
    0.52,
    secondSofaZ + Math.cos(secondSofaRotY) * 0.06
  );
  const loungeNpcSleepYaw = secondSofaRotY;
  // Player interaction spot right in front of the second cream sofa (to yank 訓覺兔's blanket!)
  const loungeNpcSleepSpot = new THREE.Vector3(
    secondSofaX + Math.sin(secondSofaRotY) * 1.15,
    0,
    secondSofaZ + Math.cos(secondSofaRotY) * 1.15
  );

  let bellRingTimer = 0;
  let receptionistHopTimer = 0;
  let receptionistExprTimer = 0;
  let receptionistExpr: RabbitExpression = 'neutral';
  let receptionistHidden = false;
  let leungVisiting = false;
  let leungChatTimer = 0;
  let leungChatStep = 0;
  let gegeLobbyMode: GegeLobbyMode = 'none';
  let gegeChatTimer = 0;
  let gegeChatStep = 0;
  let gegeHopTimer = 0;
  let gegeSweepPhase = 0;
  let oilKingsOnSofa = false;
  let oilKingsChatTimer = 0;
  let oilKingsChatStep = 0;

  return {
    root,
    spawnPos: new THREE.Vector3(0, 0, 2.85),
    doorPos,
    isOnExitMat(pos: THREE.Vector3) {
      return (
        Math.abs(pos.x - doorPos.x) <= doorMatW / 2 + 0.15 &&
        Math.abs(pos.z - doorPos.z) <= doorMatD / 2 + 0.15
      );
    },
    receptionSpot,
    elevatorSpot,
    loungeSofaSpot,
    loungeSeatSurface,
    loungeSeatYaw,
    loungeNpcSeatSurface,
    loungeNpcSeatYaw,
    loungeNpcSleepSurface,
    loungeNpcSleepYaw,
    loungeNpcSleepSpot,
    statueSpot,
    roomHalfW: roomW / 2 - 0.72,
    roomHalfD: roomD / 2 - 0.72,
    colliders,
    getReceptionistSeason() {
      return receptionistSeason;
    },
    setReceptionistSeason(season: ReceptionistSeason) {
      receptionistSeason = season;
      haohaoBorrowed?.actor.doll.setCustomOutfitSpec(
        season === 'winter' ? HAOHAO_WINTER_OUTFIT : HAOHAO_SUMMER_OUTFIT
      );
      receptionistHopTimer = 0.55;
      receptionistExpr = 'happy';
      receptionistExprTimer = 3.2;
    },
    setReceptionistHidden(hidden: boolean) {
      receptionistHidden = hidden;
      if (haohaoBorrowed) {
        haohaoBorrowed.actor.doll.root.visible = !hidden;
      }
    },
    isReceptionistHidden() {
      return receptionistHidden || !haohaoBorrowed;
    },
    triggerReceptionistReact(hop = true, expression: RabbitExpression = 'happy') {
      if (hop) receptionistHopTimer = 0.48;
      receptionistExpr = expression;
      receptionistExprTimer = 3.0;
    },
    showReceptionistLine(text: string, duration = 4.6) {
      if (receptionistHidden || !haohaoBorrowed) return;
      haohaoBorrowed.actor.dialogueCloud.showTemporaryLine(text, duration);
    },
    triggerConciergeBell() {
      bellRingTimer = 0.65;
      receptionistHopTimer = 0.45;
      receptionistExpr = 'happy';
      receptionistExprTimer = 2.8;
    },
    onLeaveLobby() {
      if (gegeBorrowed) {
        if (gegeBroomGroup.parent === gegeBorrowed.actor.doll.root) {
          gegeBorrowed.actor.doll.root.remove(gegeBroomGroup);
        }
        gegeBroomGroup.visible = false;
        gegeBorrowed.actor.doll.root.position.copy(gegeBorrowed.pos);
        gegeBorrowed.actor.doll.root.rotation.copy(gegeBorrowed.rot);
        gegeBorrowed.actor.doll.root.visible = gegeBorrowed.visible;
        gegeBorrowed = null;
      }
      if (haohaoBorrowed) {
        haohaoBorrowed.actor.doll.root.position.copy(haohaoBorrowed.pos);
        haohaoBorrowed.actor.doll.root.rotation.copy(haohaoBorrowed.rot);
        haohaoBorrowed.actor.doll.root.visible = haohaoBorrowed.visible;
        haohaoBorrowed = null;
      }
      gegeLobbyMode = 'none';
      leungVisiting = false;
      leungVisitor.root.visible = false;
      parcelGroup.visible = false;
    },
    onEnterLobby(playerId?: string, sofaTaken = false, rabbits: readonly RabbitActor[] = []) {
      // Release any previously borrowed actors before re-borrowing
      if (gegeBorrowed) {
        if (gegeBroomGroup.parent === gegeBorrowed.actor.doll.root) {
          gegeBorrowed.actor.doll.root.remove(gegeBroomGroup);
        }
        gegeBroomGroup.visible = false;
        gegeBorrowed.actor.doll.root.position.copy(gegeBorrowed.pos);
        gegeBorrowed.actor.doll.root.rotation.copy(gegeBorrowed.rot);
        gegeBorrowed.actor.doll.root.visible = gegeBorrowed.visible;
        gegeBorrowed = null;
      }
      if (haohaoBorrowed) {
        haohaoBorrowed.actor.doll.root.position.copy(haohaoBorrowed.pos);
        haohaoBorrowed.actor.doll.root.rotation.copy(haohaoBorrowed.rot);
        haohaoBorrowed.actor.doll.root.visible = haohaoBorrowed.visible;
        haohaoBorrowed = null;
      }

      const realHaohao = rabbits.find((r) => r.doll.config.id === 'haohao');
      const canShowHaohao =
        playerId !== 'haohao' && Boolean(realHaohao && isBorrowableForLobby(realHaohao));
      receptionistHidden = !canShowHaohao;
      if (canShowHaohao && realHaohao) {
        haohaoBorrowed = {
          actor: realHaohao,
          pos: realHaohao.doll.root.position.clone(),
          rot: realHaohao.doll.root.rotation.clone(),
          visible: realHaohao.doll.root.visible,
        };
        realHaohao.doll.setSelected(false);
        realHaohao.doll.root.position.set(stoolX, stoolHeight, stoolZ);
        realHaohao.doll.root.rotation.set(0, 0, 0);
        realHaohao.doll.root.visible = true;
      }

      const realGege = rabbits.find((r) => r.doll.config.id === 'gege');
      const canShowGege =
        playerId !== 'gege' && Boolean(realGege && isBorrowableForLobby(realGege));

      leungVisiting = false;
      gegeLobbyMode = 'none';
      const roll = Math.random();
      if (canShowGege) {
        if (!receptionistHidden && roll < 0.4) {
          gegeLobbyMode = 'bully';
        } else if (roll < 0.72) {
          gegeLobbyMode = 'clean';
        } else if (!receptionistHidden && roll < 0.94) {
          leungVisiting = true;
        }
      } else if (!receptionistHidden && roll < 0.5) {
        leungVisiting = true;
      }

      // ~55% chance the two Middle Eastern Oil King rabbits lounge on the 256 cream sofa (when free!)
      oilKingsOnSofa = !sofaTaken && Math.random() < 0.55;
      canolaSofaDoll.root.visible = oilKingsOnSofa;
      peanutSofaDoll.root.visible = oilKingsOnSofa;
      oilKingsChatTimer = 1.6;
      oilKingsChatStep = Math.floor(Math.random() * 6);

      leungVisitor.root.visible = leungVisiting;
      parcelGroup.visible = leungVisiting;
      leungChatTimer = 1.4;
      leungChatStep = 0;

      gegeChatTimer = 1.2;
      gegeChatStep = 0;
      gegeHopTimer = 0;
      gegeSweepPhase = 0;
      if (gegeLobbyMode !== 'none' && realGege) {
        gegeBorrowed = {
          actor: realGege,
          pos: realGege.doll.root.position.clone(),
          rot: realGege.doll.root.rotation.clone(),
          visible: realGege.doll.root.visible,
        };
        realGege.doll.setSelected(false);
        realGege.doll.root.visible = true;
        if (gegeLobbyMode === 'bully') {
          realGege.doll.root.position.set(-2.65, 0, -1.62);
          realGege.doll.root.rotation.set(0, Math.PI - 0.24, 0);
        } else if (gegeLobbyMode === 'clean') {
          realGege.doll.root.position.set(-3.1, 0, -0.95);
          realGege.doll.root.rotation.set(0, Math.PI * 0.5, 0);
          gegeBroomGroup.visible = true;
          realGege.doll.root.add(gegeBroomGroup);
        }
      }
    },
    isLeungVisitingReception() {
      return leungVisiting;
    },
    getGegeLobbyMode() {
      return gegeLobbyMode;
    },
    areOilKingsOnSofa() {
      return oilKingsOnSofa;
    },
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      const entries: LobbyDialogueCloudEntry[] = [];
      if (!receptionistHidden && haohaoBorrowed) {
        entries.push({
          id: 'haohao',
          name: HAOHAO_DOLL_CONFIG.name,
          furColor: HAOHAO_DOLL_CONFIG.furColor,
          shirtColor: receptionistSeason === 'winter' ? '#b91d2b' : '#566472',
          visible: haohaoBorrowed.actor.doll.root.visible,
          cloud: haohaoBorrowed.actor.dialogueCloud,
        });
      }
      entries.push({
        id: 'founderLeung',
        name: '梁敏嬋',
        furColor: '#f3d8c4',
        shirtColor: '#4f7c9b',
        visible: leungVisiting,
        cloud: leungVisitor.dialogueCloud,
      });
      if (gegeLobbyMode !== 'none' && gegeBorrowed) {
        entries.push({
          id: 'gege',
          name: GEGE_DOLL_CONFIG.name,
          furColor: GEGE_DOLL_CONFIG.furColor,
          shirtColor: GEGE_DOLL_CONFIG.shirtColor,
          visible: gegeBorrowed.actor.doll.root.visible,
          cloud: gegeBorrowed.actor.dialogueCloud,
        });
      }
      entries.push(
        {
          id: 'canolaOilKing',
          name: CANOLA_OIL_KING_CONFIG.name,
          furColor: CANOLA_OIL_KING_CONFIG.furColor,
          shirtColor: CANOLA_OIL_KING_CONFIG.capeColor ?? '#c41e18',
          visible: oilKingsOnSofa,
          cloud: canolaSofaCloud,
        },
        {
          id: 'peanutOilKing',
          name: PEANUT_OIL_KING_CONFIG.name,
          furColor: PEANUT_OIL_KING_CONFIG.furColor,
          shirtColor: PEANUT_OIL_KING_CONFIG.capeColor ?? '#c81b1a',
          visible: oilKingsOnSofa,
          cloud: peanutSofaCloud,
        }
      );
      return entries;
    },
    update(dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
      // Camera-aware cutaway walls & ceiling so orbiting never obstructs the view
      if (cameraPos) {
        leftWallGroup.visible = cameraPos.x >= -roomW / 2 + 1.1;
        rightWallGroup.visible = cameraPos.x <= roomW / 2 - 1.1;
        backWallGroup.visible = cameraPos.z >= -roomD / 2 + 1.1;
        frontWallGroup.visible = cameraPos.z <= roomD / 2 - 1.1;
        ceilingGroup.visible = cameraPos.y <= roomH - 0.25;
      } else {
        leftWallGroup.visible = true;
        rightWallGroup.visible = true;
        backWallGroup.visible = true;
        frontWallGroup.visible = false;
        ceilingGroup.visible = true;
      }

      // Gentle luxury shimmer on the multi-ring LED chandelier
      const pulse = 1.22 + Math.sin(elapsed * 1.5) * 0.08;
      for (let i = 0; i < ringGlowMats.length; i++) {
        ringGlowMats[i].emissiveIntensity = pulse + Math.sin(elapsed * 1.8 + i * 0.7) * 0.05;
      }
      receptionLight.intensity = 2.55 + Math.sin(elapsed * 1.5) * 0.08;

      // Concierge bell bounce animation when rung
      if (bellRingTimer > 0) {
        bellRingTimer = Math.max(0, bellRingTimer - dt);
        const bounce = Math.sin(bellRingTimer * 28) * bellRingTimer * 0.16;
        bellGroup.rotation.z = bounce;
        bellButton.position.y = 0.092 - Math.min(0.014, bellRingTimer * 0.03);
      } else {
        bellGroup.rotation.z = 0;
        bellButton.position.y = 0.092;
      }

      // 皓皓兔 receptionist gentle idle animation & happy hop reaction
      if (!receptionistHidden && haohaoBorrowed) {
        let hopY = 0;
        let verticalVelocity = 0;
        let isGrounded = true;
        if (receptionistHopTimer > 0) {
          receptionistHopTimer = Math.max(0, receptionistHopTimer - dt);
          const phase = 1 - receptionistHopTimer / 0.55;
          hopY = Math.max(0, Math.sin(phase * Math.PI) * 0.24);
          verticalVelocity = Math.cos(phase * Math.PI) * 2.2;
          isGrounded = hopY < 0.01;
        }
        if (receptionistExprTimer > 0) {
          receptionistExprTimer = Math.max(0, receptionistExprTimer - dt);
          if (receptionistExprTimer <= 0) receptionistExpr = 'neutral';
        }
        haohaoBorrowed.actor.doll.root.position.set(stoolX, stoolHeight + hopY, stoolZ);
        haohaoBorrowed.actor.doll.root.rotation.y = Math.sin(elapsed * 0.55) * 0.12;
        haohaoBorrowed.actor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity,
          isGrounded,
          justLanded: false,
          expression: receptionistExpr,
        });
        haohaoBorrowed.actor.dialogueCloud.deferRandomLine(2.5, true);
        haohaoBorrowed.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }

      // 哥哥兔 in 256 Lobby: bullying/teasing 皓皓兔 OR sweeping/cleaning reception!
      if (gegeLobbyMode === 'bully' && gegeBorrowed) {
        let gHopY = 0;
        let gVelY = 0;
        let gGrounded = true;
        if (gegeHopTimer > 0) {
          gegeHopTimer = Math.max(0, gegeHopTimer - dt);
          const phase = 1 - gegeHopTimer / 0.45;
          gHopY = Math.max(0, Math.sin(phase * Math.PI) * 0.22);
          gVelY = Math.cos(phase * Math.PI) * 2.0;
          gGrounded = gHopY < 0.01;
        }
        // Mischievous side-to-side teasing sway right in front of 皓皓兔's reception desk
        const swayX = Math.sin(elapsed * 2.2) * 0.18;
        gegeBorrowed.actor.doll.root.position.set(-2.55 + swayX, gHopY, -1.62);
        gegeBorrowed.actor.doll.root.rotation.y = Math.PI - 0.22 + Math.sin(elapsed * 2.6) * 0.18;
        gegeBorrowed.actor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0.45,
          maxSpeed: 4.5,
          verticalVelocity: gVelY,
          isGrounded: gGrounded,
          justLanded: false,
          expression: 'happy',
        });
        gegeChatTimer -= dt;
        if (gegeChatTimer <= 0) {
          const script = GEGE_BULLY_HAOHAO_CHAT[getLocale()];
          const entry = script[gegeChatStep % script.length];
          gegeChatStep = (gegeChatStep + 1) % script.length;
          if (entry.speaker === 'gege') {
            gegeBorrowed.actor.dialogueCloud.showTemporaryLine(entry.text, 4.3);
            gegeHopTimer = 0.42;
            if (entry.ringBell) {
              bellRingTimer = 0.62;
              receptionistHopTimer = 0.35;
              receptionistExpr = 'surprised';
              receptionistExprTimer = 2.6;
            }
          } else if (!receptionistHidden && haohaoBorrowed) {
            haohaoBorrowed.actor.dialogueCloud.showTemporaryLine(entry.text, 4.3);
            receptionistHopTimer = 0.42;
            receptionistExpr = 'angry';
            receptionistExprTimer = 2.8;
          }
          gegeChatTimer = 4.9;
        }
        gegeBorrowed.actor.dialogueCloud.deferRandomLine(2.5, true);
        gegeBorrowed.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      } else if (gegeLobbyMode === 'clean' && gegeBorrowed) {
        gegeSweepPhase += dt * 0.72;
        const prevX = gegeBorrowed.actor.doll.root.position.x;
        const prevZ = gegeBorrowed.actor.doll.root.position.z;
        const sweepX = -2.1 + Math.sin(gegeSweepPhase) * 1.45;
        const sweepZ = -0.88 + Math.sin(gegeSweepPhase * 2) * 0.32;
        const dx = sweepX - prevX;
        const dz = sweepZ - prevZ;
        gegeBorrowed.actor.doll.root.position.set(sweepX, 0, sweepZ);
        if (Math.hypot(dx, dz) > 0.001) {
          const targetYaw = Math.atan2(dx, dz);
          const diff = Math.atan2(
            Math.sin(targetYaw - gegeBorrowed.actor.doll.root.rotation.y),
            Math.cos(targetYaw - gegeBorrowed.actor.doll.root.rotation.y)
          );
          gegeBorrowed.actor.doll.root.rotation.y += diff * Math.min(1, dt * 6);
        }
        // Rhythmic broom sweeping motion!
        gegeBroomGroup.rotation.z = Math.sin(elapsed * 6.5) * 0.38;
        gegeBroomGroup.rotation.x = 0.32 + Math.cos(elapsed * 6.5) * 0.1;
        gegeBorrowed.actor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 1.25,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          expression: 'happy',
        });
        gegeChatTimer -= dt;
        if (gegeChatTimer <= 0) {
          const script = GEGE_CLEAN_LOBBY_CHAT[getLocale()];
          let entry = script[gegeChatStep % script.length];
          gegeChatStep = (gegeChatStep + 1) % script.length;
          if (receptionistHidden && entry.speaker === 'haohao') {
            entry = script[gegeChatStep % script.length];
            gegeChatStep = (gegeChatStep + 1) % script.length;
          }
          if (entry.speaker === 'gege') {
            gegeBorrowed.actor.dialogueCloud.showTemporaryLine(entry.text, 4.4);
          } else if (!receptionistHidden && haohaoBorrowed) {
            haohaoBorrowed.actor.dialogueCloud.showTemporaryLine(entry.text, 4.4);
            receptionistHopTimer = 0.32;
            receptionistExpr = 'happy';
            receptionistExprTimer = 2.4;
          }
          gegeChatTimer = 5.1;
        }
        gegeBorrowed.actor.dialogueCloud.deferRandomLine(2.5, true);
        gegeBorrowed.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }

      // 中東油王兔 (芥花籽油王 & 花生油王) lounging & chatting on the 256 lobby cream sofa!
      if (oilKingsOnSofa) {
        canolaSofaDoll.updateAnimation({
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
        peanutSofaDoll.updateAnimation({
          dt,
          elapsed: elapsed + 0.9,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: true,
          expression: 'happy',
        });
        oilKingsChatTimer -= dt;
        if (oilKingsChatTimer <= 0) {
          const script = OIL_KINGS_LOBBY_CHAT[getLocale()];
          const entry = script[oilKingsChatStep % script.length];
          oilKingsChatStep = (oilKingsChatStep + 1) % script.length;
          if (entry.speaker === 'canola') {
            canolaSofaCloud.showTemporaryLine(entry.text, 4.5);
          } else {
            peanutSofaCloud.showTemporaryLine(entry.text, 4.5);
          }
          oilKingsChatTimer = 5.2;
        }
        canolaSofaCloud.update(dt, elapsed, false, 0, false, false);
        peanutSofaCloud.update(dt, elapsed, false, 0, false, false);
      }

      // 梁敏嬋 parcel-pickup chat with 皓皓兔 at 256 reception!
      if (leungVisiting) {
        leungVisitor.update({
          dt,
          elapsed,
          pose: 'photoSmile',
        });
        leungChatTimer -= dt;
        if (leungChatTimer <= 0) {
          const script = LEUNG_PARCEL_CHAT[getLocale()];
          const entry = script[leungChatStep % script.length];
          leungChatStep = (leungChatStep + 1) % script.length;
          if (entry.speaker === 'leung') {
            leungVisitor.dialogueCloud.showTemporaryLine(entry.text, 4.2);
          } else if (haohaoBorrowed) {
            haohaoBorrowed.actor.dialogueCloud.showTemporaryLine(entry.text, 4.2);
            receptionistHopTimer = 0.35;
            receptionistExpr = 'happy';
            receptionistExprTimer = 2.6;
          }
          leungChatTimer = 4.8;
        }
        leungVisitor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }
    },
  };
}
