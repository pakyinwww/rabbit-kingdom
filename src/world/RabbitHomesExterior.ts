import * as THREE from 'three';
import { freezeStaticMatrices } from '../config/performance';
import { getTerrainHeight } from './terrain';
import { createPlasterTexture, createRoofShingleTexture } from '../textures/proceduralTextures';
import { RABBIT_HOME_SPECS, type RabbitHomeSpec } from './rabbitHomesData';
import type { CircleCollider, CottageDoorSpot } from './CottageVillage';
import {
  HOME_GATHERING_COPY,
  type HomeGatheringActivity,
} from '../i18n/homeGatheringDialogues';
import { getLocale } from '../i18n/translations';

export interface RabbitHomeExteriorRecord {
  spec: RabbitHomeSpec;
  group: THREE.Group;
  doorSpot: CottageDoorSpot;
  houseCenter: THREE.Vector3;
  yardRestPos: THREE.Vector3;
  yardRestYaw: number;
  yardRestSpots: Array<{ pos: THREE.Vector3; yaw: number }>;
  setOccupied: (occupied: boolean) => void;
  setGathering: (activity: HomeGatheringActivity | null) => void;
  setLod: (visible: boolean, detailVisible: boolean) => void;
  update: (dt: number, elapsed: number, baseWindowFactor: number) => void;
}

interface ChimneyPuff {
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  origin: THREE.Vector3;
  phase: number;
}

function createHomeSignTexture(spec: RabbitHomeSpec): THREE.CanvasTexture {
  const w = 512;
  const h = 152;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Background tint harmonizing with roof color
  ctx.fillStyle = spec.roofColor;
  ctx.fillRect(0, 0, w, h);

  // Inner soft cream panel for crisp legibility
  ctx.fillStyle = 'rgba(255, 251, 243, 0.94)';
  ctx.fillRect(10, 10, w - 20, h - 20);

  // Accent inner border
  ctx.strokeStyle = spec.roofColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  // Chinese home name
  ctx.fillStyle = '#2f2520';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = spec.homeNameZh.length > 9 ? 40 : 46;
  ctx.font = `800 ${fontSize}px "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
  ctx.fillText(spec.homeNameZh, w / 2, h * 0.44);

  // English subtitle
  ctx.fillStyle = '#6c5a50';
  ctx.font = '700 22px "Nunito", "Segoe UI", sans-serif';
  ctx.fillText(spec.signSubEn, w / 2, h * 0.77);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const GATHERING_THEME_COLORS: Record<
  HomeGatheringActivity,
  { bgInner: string; bgOuter: string; rim: string; banner: string }
> = {
  chat: { bgInner: '#fffaf0', bgOuter: '#ffe4c4', rim: '#e08b3e', banner: '#c96828' },
  boardgame: { bgInner: '#fffdf2', bgOuter: '#d9ecff', rim: '#4d88d6', banner: '#2d62a8' },
  tryOn: { bgInner: '#fff7fb', bgOuter: '#ffd9e8', rim: '#e0648f', banner: '#c24270' },
  snacks: { bgInner: '#fff9f2', bgOuter: '#ffe0d4', rim: '#e67856', banner: '#c95238' },
};

const gatheringMedallionTexCache = new Map<string, THREE.CanvasTexture>();
const gatheringBannerTexCache = new Map<string, THREE.CanvasTexture>();
const homeBadgeTexCache = new Map<string, THREE.CanvasTexture>();

function getGatheringMedallionTexture(activity: HomeGatheringActivity): THREE.CanvasTexture {
  const locale = getLocale();
  const key = `${activity}:${locale}`;
  const cached = gatheringMedallionTexCache.get(key);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const theme = GATHERING_THEME_COLORS[activity];
  const actCopy = HOME_GATHERING_COPY[locale].activities[activity];

  // Radial pastel sunburst circle
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 10;
  const grad = ctx.createRadialGradient(cx, cy - 12, 16, cx, cy, r);
  grad.addColorStop(0, theme.bgInner);
  grad.addColorStop(1, theme.bgOuter);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Warm golden double border
  ctx.strokeStyle = theme.rim;
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 11, 0, Math.PI * 2);
  ctx.stroke();

  // Cute twin-bunny silhouette ears at top (gathering logo emblem)
  ctx.fillStyle = theme.rim;
  ctx.globalAlpha = 0.24;
  for (const bx of [-34, 34]) {
    ctx.beginPath();
    ctx.ellipse(cx + bx - 9, 54, 7, 19, -0.18, 0, Math.PI * 2);
    ctx.ellipse(cx + bx + 9, 54, 7, 19, 0.18, 0, Math.PI * 2);
    ctx.arc(cx + bx, 74, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Sparkle dots
  ctx.fillStyle = '#f5b83d';
  for (const [sx, sy] of [
    [52, 92],
    [204, 92],
    [128, 36],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Big vivid activity icon in center
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 92px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.fillText(actCopy.icon, cx, cy - 6);

  // Festive curved pill ribbon at bottom
  ctx.fillStyle = theme.banner;
  ctx.beginPath();
  ctx.roundRect(38, 174, size - 76, 42, 21);
  ctx.fill();
  ctx.strokeStyle = '#fff9ee';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px "Noto Sans TC", "Nunito", sans-serif';
  ctx.fillText(locale === 'zh-TW' ? '🎉 聚會中' : '🎉 PARTY!', cx, 196);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  gatheringMedallionTexCache.set(key, tex);
  return tex;
}

function getGatheringFloatingTexture(activity: HomeGatheringActivity): THREE.CanvasTexture {
  const locale = getLocale();
  const key = `${activity}:${locale}`;
  const cached = gatheringBannerTexCache.get(key);
  if (cached) return cached;

  const w = 384;
  const h = 116;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const theme = GATHERING_THEME_COLORS[activity];
  const actCopy = HOME_GATHERING_COPY[locale].activities[activity];

  // Pill body (slightly inset so anti-aliased border never clips canvas edge)
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, theme.bgInner);
  grad.addColorStop(1, theme.bgOuter);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(22, 16, w - 34, h - 32, 42);
  ctx.fill();
  ctx.strokeStyle = theme.rim;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Left circular logo medallion overlapping pill edge
  const lx = 58;
  const ly = h / 2;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(lx, ly, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = theme.rim;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 46px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.fillText(actCopy.icon, lx, ly + 2);

  // Right text stack: small "🎉 聚會中" kicker + crisp activity label
  const textX = 228;
  ctx.fillStyle = theme.banner;
  ctx.font = '800 21px "Noto Sans TC", "Nunito", sans-serif';
  ctx.fillText(locale === 'zh-TW' ? '🎉 屋企聚會中' : '🎉 HOME GATHERING', textX, 41);

  ctx.fillStyle = '#3b241c';
  ctx.font = '900 31px "Noto Sans TC", "Nunito", sans-serif';
  ctx.fillText(actCopy.shortTitle, textX, 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  gatheringBannerTexCache.set(key, tex);
  return tex;
}

function getHomeOccupiedTexture(color: string): THREE.CanvasTexture {
  const locale = getLocale();
  const key = `${color}:${locale}`;
  const cached = homeBadgeTexCache.get(key);
  if (cached) return cached;

  const w = 280;
  const h = 96;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Clean high-DPI pill with generous outer padding so edges never crop
  ctx.fillStyle = 'rgba(255, 251, 244, 0.96)';
  ctx.beginPath();
  ctx.roundRect(14, 12, w - 28, h - 24, 36);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#3f2e26';
  ctx.font = '900 36px "Noto Sans TC", "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(locale === 'zh-TW' ? '🏠 在家' : '🏠 Home', w / 2, h / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  homeBadgeTexCache.set(key, tex);
  return tex;
}

function createOccupiedBadgeSprite(color: string): {
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  setBadgeMode: (gathering: HomeGatheringActivity | null) => void;
} {
  const mat = new THREE.SpriteMaterial({
    map: getHomeOccupiedTexture(color),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.62, 0.56, 1);
  sprite.raycast = () => {};

  let lastKey = `home:${getLocale()}`;
  return {
    sprite,
    mat,
    setBadgeMode(gathering: HomeGatheringActivity | null) {
      const nextKey = `${gathering ?? 'home'}:${getLocale()}`;
      if (nextKey === lastKey) return;
      lastKey = nextKey;
      if (gathering) {
        mat.map = getGatheringFloatingTexture(gathering);
        sprite.scale.set(2.38, 0.72, 1);
      } else {
        mat.map = getHomeOccupiedTexture(color);
        sprite.scale.set(1.62, 0.56, 1);
      }
      mat.needsUpdate = true;
    },
  };
}

/**
 * Creates a charming golden circular Gathering Logo Medallion Stand right beside
 * the front doorway plus festive awning fairy bulbs when rabbits gather inside!
 */
function createDoorwayGatheringLogo(goldMat: THREE.Material): {
  root: THREE.Group;
  medallionPivot: THREE.Group;
  bulbMats: THREE.MeshStandardMaterial[];
  setActivity: (activity: HomeGatheringActivity | null) => void;
} {
  const root = new THREE.Group();
  root.visible = false;
  root.userData.dynamicMatrix = true;

  // 1. Porch entrance Logo Medallion Stand (to the right of the stone doorstep)
  const stand = new THREE.Group();
  stand.position.set(1.24, 0, 2.94);
  stand.rotation.y = -0.16;
  root.add(stand);

  const creamMat = new THREE.MeshStandardMaterial({ color: '#fff8ee', roughness: 0.72 });
  const basePed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.14, 12), goldMat);
  basePed.position.y = 0.07;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.32, 10), creamMat);
  pole.position.y = 0.76;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.022, 6, 12), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.4;
  stand.add(basePed, pole, collar);

  const medallionPivot = new THREE.Group();
  medallionPivot.position.set(0, 1.88, 0);
  stand.add(medallionPivot);

  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 10, 24), goldMat);
  const discBacking = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.055, 22), goldMat);
  discBacking.rotation.x = Math.PI / 2;

  const faceMat = new THREE.MeshStandardMaterial({
    map: getGatheringMedallionTexture('chat'),
    roughness: 0.34,
    emissive: '#fff4de',
    emissiveIntensity: 0.22,
  });
  const frontFace = new THREE.Mesh(new THREE.CircleGeometry(0.43, 24), faceMat);
  frontFace.position.z = 0.032;
  const backFace = new THREE.Mesh(new THREE.CircleGeometry(0.43, 24), faceMat);
  backFace.rotation.y = Math.PI;
  backFace.position.z = -0.032;
  medallionPivot.add(haloRing, discBacking, frontFace, backFace);

  // Cute tiny twin golden bunny ears on top of the circular logo medallion!
  for (const sx of [-0.14, 0.14]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.17, 6, 8), goldMat);
    ear.position.set(sx, 0.56, 0);
    ear.rotation.z = -sx * 1.1;
    medallionPivot.add(ear);
  }

  // 6 twinkling fairy bulbs around the medallion halo + 5 festive party bulbs along the front awning!
  const bulbColors = ['#ffd166', '#ff8fab', '#8ecae6', '#95d5b2', '#ffb703', '#cdb4db'];
  const bulbMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const bMat = new THREE.MeshStandardMaterial({
      color: bulbColors[i % bulbColors.length],
      emissive: bulbColors[i % bulbColors.length],
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    bulbMats.push(bMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), bMat);
    bulb.position.set(Math.cos(ang) * 0.49, Math.sin(ang) * 0.49, 0.02);
    medallionPivot.add(bulb);
  }

  // Awning party string lights directly over the doorway
  for (let i = -2; i <= 2; i++) {
    const bMat = new THREE.MeshStandardMaterial({
      color: bulbColors[(i + 5) % bulbColors.length],
      emissive: bulbColors[(i + 5) % bulbColors.length],
      emissiveIntensity: 0.95,
      roughness: 0.25,
    });
    bulbMats.push(bMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), bMat);
    const sag = -Math.cos((i / 2) * 1.1) * 0.08;
    bulb.position.set(i * 0.42, 2.44 + sag, 2.79);
    root.add(bulb);
  }

  let lastKey = '';
  return {
    root,
    medallionPivot,
    bulbMats,
    setActivity(activity: HomeGatheringActivity | null) {
      root.visible = activity !== null;
      if (!activity) return;
      const key = `${activity}:${getLocale()}`;
      if (key === lastKey) return;
      lastKey = key;
      faceMat.map = getGatheringMedallionTexture(activity);
      faceMat.needsUpdate = true;
    },
  };
}

function addPitchedRoof(
  group: THREE.Group,
  roofMat: THREE.Material,
  halfW: number,
  height: number,
  depth: number,
  y: number
): void {
  const shape = new THREE.Shape();
  shape.moveTo(-halfW, 0);
  shape.lineTo(0, height);
  shape.lineTo(halfW, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geo, roofMat);
  mesh.position.y = y;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
}

function addPagodaRoof(
  group: THREE.Group,
  roofMat: THREE.Material,
  goldMat: THREE.Material,
  y: number
): void {
  // Lower wide upturned eave tier
  const lowerTier = new THREE.Mesh(new THREE.ConeGeometry(4.0, 1.35, 4), roofMat);
  lowerTier.rotation.y = Math.PI / 4;
  lowerTier.position.y = y + 0.65;
  lowerTier.scale.set(1.06, 1, 0.94);
  lowerTier.castShadow = true;
  lowerTier.receiveShadow = true;
  group.add(lowerTier);

  // Upper tiered pagoda cap
  const upperTier = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.25, 4), roofMat);
  upperTier.rotation.y = Math.PI / 4;
  upperTier.position.y = y + 1.75;
  upperTier.castShadow = true;
  group.add(upperTier);

  // Golden ridge finial
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), goldMat);
  finial.position.y = y + 2.45;
  group.add(finial);

  // Upturned gold corner tips
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 6), goldMat);
      tip.position.set(sx * 2.82, y + 0.2, sz * 2.5);
      tip.rotation.z = -sx * 0.48;
      tip.rotation.x = sz * 0.48;
      group.add(tip);
    }
  }
}

function addPalaceDomeRoof(
  group: THREE.Group,
  roofMat: THREE.Material,
  goldMat: THREE.Material,
  y: number
): void {
  // Ornate crimson & gold crenellated parapet deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.34, 4.55), roofMat);
  deck.position.y = y + 0.17;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(5.48, 0.12, 4.68), goldMat);
  goldTrim.position.y = y + 0.38;
  group.add(goldTrim);

  // Central gleaming golden onion dome
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 0.52, 16), roofMat);
  drum.position.y = y + 0.66;
  drum.castShadow = true;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.58, 18, 14), goldMat);
  dome.scale.set(1, 0.95, 1);
  dome.position.y = y + 1.48;
  dome.castShadow = true;
  const spireTip = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.82, 12), goldMat);
  spireTip.position.y = y + 3.0;
  const spireOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), goldMat);
  spireOrb.position.y = y + 3.45;
  group.add(drum, dome, spireTip, spireOrb);

  // Four corner mini palace turrets with golden domes
  for (const sx of [-2.38, 2.38]) {
    for (const sz of [-1.98, 1.98]) {
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.72, 10), roofMat);
      turret.position.set(sx, y + 0.74, sz);
      const miniDome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), goldMat);
      miniDome.position.set(sx, y + 1.18, sz);
      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 8), goldMat);
      pin.position.set(sx, y + 1.56, sz);
      group.add(turret, miniDome, pin);
    }
  }
}

/**
 * Adds bespoke exterior architecture details & front-yard signature props tailored to each rabbit!
 */
function addSignatureExteriorDetails(
  group: THREE.Group,
  spec: RabbitHomeSpec,
  accentMat: THREE.Material,
  trimMat: THREE.Material,
  goldMat: THREE.Material,
  darkMat: THREE.Material
): void {
  const leafMat = new THREE.MeshStandardMaterial({ color: '#6cb872', roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#8f6242', roughness: 0.82 });

  switch (spec.archStyle) {
    case 'giantCabin': {
      // Exposed corner timber logs
      for (const sx of [-2.45, 2.45]) {
        for (const sz of [-2.0, 2.0]) {
          const log = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 3.05, 8), woodMat);
          log.position.set(sx, 1.9, sz);
          log.castShadow = true;
          group.add(log);
        }
      }
      // Giant plush swivel office chair in front yard (right side)
      const chair = new THREE.Group();
      chair.position.set(2.05, 0.05, 3.3);
      chair.rotation.y = -0.45;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.14, 10), darkMat);
      base.position.y = 0.08;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.45, 8), darkMat);
      stem.position.y = 0.32;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 1.05), accentMat);
      seat.position.y = 0.58;
      seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.18, 0.24), accentMat);
      back.position.set(0, 1.2, -0.42);
      back.castShadow = true;
      chair.add(base, stem, seat, back);
      group.add(chair);

      // Oversized golden mug on tiny porch table
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.34, 10), goldMat);
      mug.position.set(-1.95, 0.72, 3.05);
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.55, 10), woodMat);
      tbl.position.set(-1.95, 0.28, 3.05);
      group.add(tbl, mug);
      break;
    }

    case 'greenhouse': {
      // Side sunlit glass conservatory wing
      const glassMat = new THREE.MeshStandardMaterial({
        color: '#d8f1ff',
        transparent: true,
        opacity: 0.62,
        roughness: 0.18,
      });
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.2, 3.0), glassMat);
      wing.position.set(3.25, 1.5, -0.2);
      group.add(wing);
      const wingFrame = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.14, 3.08), trimMat);
      wingFrame.position.set(3.25, 2.62, -0.2);
      group.add(wingFrame);

      // Potted wildflowers & tiny wooden stargazing telescope in front yard
      const flowerColors = ['#ff9cb6', '#ffe382', '#95c4eb', '#d5b5f2'];
      for (let i = 0; i < 4; i++) {
        const px = -2.35 + i * 0.58;
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.28, 8), woodMat);
        pot.position.set(px, 0.16, 3.25);
        const bloom = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 8, 8),
          new THREE.MeshStandardMaterial({ color: flowerColors[i], roughness: 0.78 })
        );
        bloom.position.set(px, 0.44, 3.25);
        group.add(pot, bloom);
      }
      // Mini telescope
      const tripod = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 3), woodMat);
      tripod.position.set(2.0, 0.45, 3.25);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.82, 10), goldMat);
      tube.position.set(2.0, 0.96, 3.25);
      tube.rotation.x = -0.65;
      group.add(tripod, tube);
      break;
    }

    case 'sleepyCloud': {
      // Fluffy white cloud puffs lining the front eaves
      const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 });
      for (let i = -2; i <= 2; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), cloudMat);
        puff.position.set(i * 0.95, 3.42, 2.38);
        puff.scale.set(1.25, 0.75, 0.85);
        group.add(puff);
      }
      // Glowing crescent-moon yard lamp
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.9, 8), trimMat);
      pole.position.set(-2.15, 0.95, 3.25);
      const moonMat = new THREE.MeshStandardMaterial({
        color: '#fff4b8',
        emissive: '#ffdf78',
        emissiveIntensity: 0.7,
        roughness: 0.3,
      });
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.09, 8, 14, Math.PI * 1.35), moonMat);
      moon.position.set(-2.15, 2.08, 3.25);
      moon.rotation.z = 0.55;
      group.add(pole, moon);

      // Giant plush cloud pillow on right lawn
      const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), cloudMat);
      pillow.scale.set(1.35, 0.48, 1.05);
      pillow.position.set(1.95, 0.3, 3.25);
      pillow.castShadow = true;
      group.add(pillow);
      break;
    }

    case 'floralAtelier': {
      // Dressmaker mannequin on front yard right
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.24, 0.62, 8), woodMat);
      stand.position.set(2.05, 0.32, 3.15);
      const skirt = new THREE.Mesh(
        new THREE.ConeGeometry(0.44, 0.82, 12),
        new THREE.MeshStandardMaterial({ color: '#c95b48', roughness: 0.82 })
      );
      skirt.position.set(2.05, 0.92, 3.15);
      skirt.castShadow = true;
      const bodice = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.42, 10),
        new THREE.MeshStandardMaterial({ color: '#3b281c', roughness: 0.8 })
      );
      bodice.position.set(2.05, 1.48, 3.15);
      group.add(stand, skirt, bodice);

      // Rose arbor framing the walkway
      const archMat = new THREE.MeshStandardMaterial({ color: '#f4ede2', roughness: 0.85 });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.08, 8, 18, Math.PI), archMat);
      arch.position.set(0, 2.15, 3.75);
      group.add(arch);
      for (const sx of [-1.32, 1.32]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.15, 8), archMat);
        post.position.set(sx, 1.08, 3.75);
        group.add(post);
      }
      const roseMat = new THREE.MeshStandardMaterial({ color: '#e66c75', roughness: 0.78 });
      for (let i = 0; i <= 4; i++) {
        const ang = (i / 4) * Math.PI;
        const rose = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), roseMat);
        rose.position.set(Math.cos(ang) * 1.32, 2.15 + Math.sin(ang) * 1.32, 3.82);
        group.add(rose);
      }
      break;
    }

    case 'spotlessCottage': {
      // Sparkling white welcome mat & lavender topiary pots
      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.05, 0.75),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 })
      );
      matMesh.position.set(0, 0.05, 3.45);
      group.add(matMesh);

      const lavMat = new THREE.MeshStandardMaterial({ color: '#b598ad', roughness: 0.82 });
      for (const sx of [-1.95, 1.95]) {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.38, 10), trimMat);
        pot.position.set(sx, 0.2, 3.15);
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 10), lavMat);
        bush.position.set(sx, 0.65, 3.15);
        bush.castShadow = true;
        group.add(pot, bush);
      }
      break;
    }

    case 'daisyCabin': {
      // Big 3D blue daisy roof crest!
      const daisyGroup = new THREE.Group();
      daisyGroup.position.set(0, 4.35, 2.38);
      const petalMat = new THREE.MeshStandardMaterial({ color: '#7b9bb0', roughness: 0.75 });
      const centerMat = new THREE.MeshStandardMaterial({ color: '#f3d189', roughness: 0.7 });
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), petalMat);
        p.position.set(Math.cos(ang) * 0.34, Math.sin(ang) * 0.34, 0);
        p.scale.set(1.1, 1.1, 0.5);
        daisyGroup.add(p);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), centerMat);
      center.position.z = 0.06;
      daisyGroup.add(center);
      group.add(daisyGroup);

      // Quirky tilted signpost & carrot biscuit basket
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.45, 8), woodMat);
      post.position.set(-2.0, 0.72, 3.2);
      post.rotation.z = 0.14;
      const arrow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.24, 0.08), accentMat);
      arrow.position.set(-1.92, 1.25, 3.24);
      arrow.rotation.z = -0.18;
      group.add(post, arrow);

      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.36, 10), woodMat);
      basket.position.set(1.9, 0.2, 3.15);
      const carrot = new THREE.Mesh(
        new THREE.ConeGeometry(0.09, 0.35, 8),
        new THREE.MeshStandardMaterial({ color: '#eb7d34', roughness: 0.78 })
      );
      carrot.position.set(1.9, 0.48, 3.15);
      carrot.rotation.z = 0.4;
      group.add(basket, carrot);
      break;
    }

    case 'miniBungalow': {
      // Golden Village Chief star emblem on gable
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldMat);
      star.position.set(0, 4.35, 2.38);
      group.add(star);

      // Tiny white picket fence + mini flag pole + giant-compared-to-Bean mailbox
      for (let i = -3; i <= 3; i++) {
        if (Math.abs(i) < 1.2) continue;
        const picket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 0.06), trimMat);
        picket.position.set(i * 0.72, 0.33, 3.7);
        group.add(picket);
      }
      const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.1, 8), goldMat);
      flagPole.position.set(2.05, 1.05, 3.2);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.04), accentMat);
      flag.position.set(2.38, 1.85, 3.2);
      group.add(flagPole, flag);

      const mbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 8), woodMat);
      mbPost.position.set(-1.95, 0.52, 3.35);
      const mbBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.52), accentMat);
      mbBox.position.set(-1.95, 1.12, 3.35);
      group.add(mbPost, mbBox);
      break;
    }

    case 'bunnyBakery': {
      // TWO GIANT CUTE BUNNY EARS + POM-POMS ON THE ROOF!
      const earMat = new THREE.MeshStandardMaterial({ color: '#f2bfc8', roughness: 0.85 });
      const innerEarMat = new THREE.MeshStandardMaterial({ color: '#fff4f6', roughness: 0.88 });
      for (const sx of [-0.95, 0.95]) {
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.25, 6, 10), earMat);
        ear.position.set(sx, 5.75, 0.25);
        ear.rotation.z = -sx * 0.16;
        ear.castShadow = true;
        const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.92, 6, 8), innerEarMat);
        inner.position.set(sx, 5.72, 0.48);
        inner.rotation.z = -sx * 0.16;
        group.add(ear, inner);
      }
      // Two cute pink pom-poms hanging from porch awning
      for (const sx of [-0.75, 0.75]) {
        const pom = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), earMat);
        pom.position.set(sx, 2.38, 2.75);
        group.add(pom);
      }
      // Outdoor tart display table
      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.54, 0.1, 12), trimMat);
      tableTop.position.set(1.95, 0.72, 3.2);
      const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.24, 0.7, 10), woodMat);
      tableLeg.position.set(1.95, 0.36, 3.2);
      const cake = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.3, 0.22, 12),
        new THREE.MeshStandardMaterial({ color: '#ffe5ec', roughness: 0.7 })
      );
      cake.position.set(1.95, 0.88, 3.2);
      const berry = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 8, 8),
        new THREE.MeshStandardMaterial({ color: '#e63956', roughness: 0.5 })
      );
      berry.position.set(1.95, 1.04, 3.2);
      group.add(tableTop, tableLeg, cake, berry);
      break;
    }

    case 'fashionStudio': {
      // Mini red carpet walkway + gold velvet stanchions!
      const carpet = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.04, 2.4),
        new THREE.MeshStandardMaterial({ color: '#c92e42', roughness: 0.88 })
      );
      carpet.position.set(0, 0.04, 3.85);
      group.add(carpet);
      for (const sx of [-0.92, 0.92]) {
        for (const sz of [3.05, 4.55]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.12, 0.82, 8), goldMat);
          post.position.set(sx, 0.42, sz);
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), goldMat);
          orb.position.set(sx, 0.85, sz);
          group.add(post, orb);
        }
      }
      break;
    }

    case 'weddingVilla': {
      // Combined 結B ❤️ 婚B Romantic Villa:
      // Floral wedding arch over porch + 3D black tuxedo bow-tie gable crest
      // + giant golden diamond wedding ring on right lawn + lucky red-packet (利是) mailbox on left lawn!
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.09, 8, 20, Math.PI), trimMat);
      arch.position.set(0, 2.15, 3.72);
      group.add(arch);
      for (const sx of [-1.45, 1.45]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.15, 10), trimMat);
        col.position.set(sx, 1.08, 3.72);
        group.add(col);
      }
      const roseMat = new THREE.MeshStandardMaterial({ color: '#f29eb0', roughness: 0.78 });
      for (let i = 0; i <= 4; i++) {
        const ang = (i / 4) * Math.PI;
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), roseMat);
        bloom.position.set(Math.cos(ang) * 1.45, 2.15 + Math.sin(ang) * 1.45, 3.78);
        group.add(bloom);
      }

      // 結B's 3D black tuxedo bow-tie crest above the roof gable
      const bowGroup = new THREE.Group();
      bowGroup.position.set(0, 4.32, 2.42);
      const leftWing = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.62, 4), darkMat);
      leftWing.rotation.z = -Math.PI / 2;
      leftWing.position.x = -0.34;
      const rightWing = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.62, 4), darkMat);
      rightWing.rotation.z = Math.PI / 2;
      rightWing.position.x = 0.34;
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), darkMat);
      bowGroup.add(leftWing, rightWing, knot);
      group.add(bowGroup);

      // 婚B's giant golden diamond wedding ring sculpture on right lawn
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 10, 20), goldMat);
      ring.position.set(2.15, 0.72, 3.25);
      const diamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.2, 0),
        new THREE.MeshStandardMaterial({
          color: '#e8f7ff',
          emissive: '#cceeff',
          emissiveIntensity: 0.45,
          roughness: 0.1,
        })
      );
      diamond.position.set(2.15, 1.32, 3.25);
      group.add(ring, diamond);

      // 結B's lucky red-packet (利是) mailbox on left lawn
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.15, 8), darkMat);
      post.position.set(-2.15, 0.58, 3.3);
      const laiseeBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.24), accentMat);
      laiseeBox.position.set(-2.15, 1.32, 3.3);
      const goldSeal = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), goldMat);
      goldSeal.position.set(-2.15, 1.32, 3.43);
      group.add(post, laiseeBox, goldSeal);
      break;
    }

    case 'thickFootDojo': {
      // Combined 白色粗腳兔 & 啡色粗腳兔 Twin Dojo Courtyard:
      // Wooden Wing-Chun training dummy (木人樁) on right + barbell weights + Grandmaster bonsai pine on left
      // + twin orange & mint-teal martial arts banners flanking the front door!
      const orangeBannerMat = new THREE.MeshStandardMaterial({ color: '#e87858', roughness: 0.78 });
      const mintBannerMat = new THREE.MeshStandardMaterial({ color: '#69a69f', roughness: 0.78 });
      const bannerL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.25, 0.06), orangeBannerMat);
      bannerL.position.set(-1.05, 1.72, 2.16);
      const bannerR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.25, 0.06), mintBannerMat);
      bannerR.position.set(1.05, 1.72, 2.16);
      group.add(bannerL, bannerR);

      // Wooden Kung-Fu Training Dummy (木人樁) on right courtyard
      const dummy = new THREE.Group();
      dummy.position.set(2.15, 0.05, 3.25);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.75, 10), woodMat);
      trunk.position.y = 0.88;
      trunk.castShadow = true;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.16, 10), darkMat);
      base.position.y = 0.08;
      const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.72, 8), woodMat);
      arm1.rotation.x = Math.PI / 2;
      arm1.position.set(-0.14, 1.32, 0.34);
      const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.72, 8), woodMat);
      arm2.rotation.x = Math.PI / 2;
      arm2.position.set(0.14, 1.14, 0.34);
      dummy.add(base, trunk, arm1, arm2);
      group.add(dummy);

      // Left courtyard: Grandmaster bonsai pine + kung-fu training barbell
      const pot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.34, 0.75), darkMat);
      pot.position.set(-2.2, 0.18, 3.1);
      const pineTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.7, 8), woodMat);
      pineTrunk.position.set(-2.2, 0.62, 3.1);
      pineTrunk.rotation.z = 0.18;
      const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 8), leafMat);
      foliage.scale.set(1.25, 0.65, 1.1);
      foliage.position.set(-2.1, 1.05, 3.1);
      group.add(pot, pineTrunk, foliage);

      const weightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 8), darkMat);
      weightBar.rotation.z = Math.PI / 2;
      weightBar.position.set(-1.35, 0.24, 3.85);
      for (const dx of [-0.4, 0.4]) {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 10), darkMat);
        disc.rotation.z = Math.PI / 2;
        disc.position.set(-1.35 + dx, 0.24, 3.85);
        group.add(disc);
      }
      group.add(weightBar);
      break;
    }

    case 'roseLoft': {
      // Climbing red rose trellis + porch bench with acoustic guitar!
      const roseMat = new THREE.MeshStandardMaterial({ color: '#c9384f', roughness: 0.75 });
      for (let i = 0; i < 6; i++) {
        const rose = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), roseMat);
        rose.position.set(-2.42 + (i % 2) * 0.24, 0.8 + i * 0.42, 2.34);
        group.add(rose);
      }
      // Porch bench + guitar
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 0.56), woodMat);
      bench.position.set(1.95, 0.22, 3.2);
      bench.castShadow = true;
      const guitarBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 10, 10),
        new THREE.MeshStandardMaterial({ color: '#d48d46', roughness: 0.6 })
      );
      guitarBody.scale.set(0.9, 1.15, 0.42);
      guitarBody.position.set(2.38, 0.65, 3.16);
      guitarBody.rotation.z = -0.25;
      const guitarNeck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.06), woodMat);
      guitarNeck.position.set(2.49, 1.18, 3.16);
      guitarNeck.rotation.z = -0.25;
      group.add(bench, guitarBody, guitarNeck);
      break;
    }

    case 'heartCottage': {
      // Big 3D red heart emblem above front door!
      const heartMat = new THREE.MeshStandardMaterial({ color: '#d64f64', roughness: 0.72 });
      const hLeft = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), heartMat);
      hLeft.position.set(-0.18, 4.38, 2.4);
      const hRight = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), heartMat);
      hRight.position.set(0.18, 4.38, 2.4);
      const hTip = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.5, 8), heartMat);
      hTip.rotation.z = Math.PI;
      hTip.position.set(0, 4.1, 2.4);
      group.add(hLeft, hRight, hTip);

      // Cozy wooden workbench on right lawn
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.62, 0.62), woodMat);
      bench.position.set(2.05, 0.32, 3.2);
      bench.castShadow = true;
      const wrench = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.07, 0.12),
        new THREE.MeshStandardMaterial({ color: '#9aa4b2', metalness: 0.65, roughness: 0.3 })
      );
      wrench.position.set(2.05, 0.66, 3.22);
      wrench.rotation.y = 0.45;
      group.add(bench, wrench);
      break;
    }

    case 'velvetLoft': {
      // Pink neon-style bunny head emblem on sleek obsidian facade!
      const neonMat = new THREE.MeshStandardMaterial({
        color: '#f5a9bd',
        emissive: '#f58ca8',
        emissiveIntensity: 0.72,
        roughness: 0.25,
      });
      const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), neonMat);
      bHead.scale.set(1.1, 0.95, 0.35);
      bHead.position.set(0, 3.65, 2.32);
      for (const sx of [-0.16, 0.16]) {
        const bEar = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.38, 6, 8), neonMat);
        bEar.position.set(sx, 4.12, 2.32);
        bEar.rotation.z = -sx * 0.5;
        group.add(bEar);
      }
      group.add(bHead);

      // Monochrome dark planter + sleek lounge chair
      const planter = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.7), darkMat);
      planter.position.set(-2.05, 0.28, 3.2);
      const plant = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 7), leafMat);
      plant.position.set(-2.05, 0.95, 3.2);
      group.add(planter, plant);
      break;
    }

    case 'handbagBoutique': {
      // Giant white bunny-handbag emblem on roof!
      const bagMat = new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.75 });
      const earPink = new THREE.MeshStandardMaterial({ color: '#f09cae', roughness: 0.78 });
      const bag = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), bagMat);
      bag.scale.set(1.2, 0.92, 0.55);
      bag.position.set(0, 4.25, 2.42);
      for (const sx of [-0.22, 0.22]) {
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 6, 8), earPink);
        ear.position.set(sx, 4.82, 2.42);
        ear.rotation.z = -sx * 0.4;
        group.add(ear);
      }
      group.add(bag);

      // Checkered picnic blanket + basket on right lawn!
      const blanket = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.04, 1.3),
        new THREE.MeshStandardMaterial({ color: '#f5b3c4', roughness: 0.92 })
      );
      blanket.position.set(2.05, 0.04, 3.45);
      const picnicBasket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.4), woodMat);
      picnicBasket.position.set(2.25, 0.24, 3.3);
      group.add(blanket, picnicBasket);
      break;
    }

    case 'christmasCabin': {
      // Snow frosting ridge cap + candy-cane porch posts + mini Christmas tree + wrapped gifts!
      const snowMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 });
      const snowRidge = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 4.95), snowMat);
      snowRidge.position.set(0, 5.52, 0);
      group.add(snowRidge);

      // Candy cane porch posts
      const redMat = new THREE.MeshStandardMaterial({ color: '#cc1c36', roughness: 0.65 });
      for (const sx of [-0.98, 0.98]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.25, 8), snowMat);
        post.position.set(sx, 1.38, 2.72);
        const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 6, 10), redMat);
        stripe.rotation.x = Math.PI / 2;
        stripe.position.set(sx, 1.65, 2.72);
        group.add(post, stripe);
      }

      // Decorated mini Christmas tree on right lawn
      const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.45, 8), woodMat);
      treeTrunk.position.set(2.1, 0.22, 3.25);
      const treeMat = new THREE.MeshStandardMaterial({ color: '#246941', roughness: 0.85 });
      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.15, 9), treeMat);
      cone1.position.set(2.1, 0.95, 3.25);
      cone1.castShadow = true;
      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.95, 9), treeMat);
      cone2.position.set(2.1, 1.62, 3.25);
      cone2.castShadow = true;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldMat);
      star.position.set(2.1, 2.18, 3.25);
      group.add(treeTrunk, cone1, cone2, star);

      // Stack of wrapped gift boxes on left lawn
      const gift1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 0.58), redMat);
      gift1.position.set(-2.0, 0.25, 3.2);
      const gift2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.42), goldMat);
      gift2.position.set(-1.95, 0.67, 3.2);
      gift2.rotation.y = 0.35;
      group.add(gift1, gift2);
      break;
    }

    case 'aibaStudio': {
      // Glowing 3D Arashi emerald-green star crest above the roof gable!
      const emeraldGlowMat = new THREE.MeshStandardMaterial({
        color: '#2eb86b',
        emissive: '#38e884',
        emissiveIntensity: 0.78,
        roughness: 0.26,
      });
      const starCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), emeraldGlowMat);
      starCore.scale.set(1.15, 1.15, 0.45);
      starCore.position.set(0, 4.35, 2.4);
      const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 18), goldMat);
      starRing.position.set(0, 4.35, 2.38);
      group.add(starCore, starRing);

      // Left porch: warm red "桂花樓" Chinese lantern hanging beside the door!
      const lanternRedMat = new THREE.MeshStandardMaterial({
        color: '#d43535',
        emissive: '#ff6b4a',
        emissiveIntensity: 0.62,
        roughness: 0.45,
      });
      const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.05), darkMat);
      lArm.position.set(1.04, 2.45, 2.28);
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), lanternRedMat);
      lantern.scale.set(0.95, 1.25, 0.95);
      lantern.position.set(1.14, 2.18, 2.28);
      const lCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10), goldMat);
      lCap.position.set(1.14, 2.42, 2.28);
      group.add(lArm, lantern, lCap);

      // Right lawn: mini stage amp + emerald electric guitar + glowing green penlights!
      const amp = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.72, 0.52), darkMat);
      amp.position.set(2.05, 0.36, 3.15);
      amp.castShadow = true;
      const ampGrill = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.04), emeraldGlowMat);
      ampGrill.position.set(2.05, 0.32, 3.41);
      const gBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.09), emeraldGlowMat);
      gBody.position.set(2.58, 0.42, 3.15);
      gBody.rotation.z = -0.18;
      const gNeck = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.68, 0.05), woodMat);
      gNeck.position.set(2.68, 0.94, 3.15);
      gNeck.rotation.z = -0.18;
      group.add(amp, ampGrill, gBody, gNeck);

      // Left lawn: Baseball bat + white baseball & basketball corner!
      const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.03, 1.02, 10), woodMat);
      bat.position.set(-2.05, 0.52, 3.2);
      bat.rotation.z = 0.28;
      const bball = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 10),
        new THREE.MeshStandardMaterial({ color: '#e67832', roughness: 0.75 })
      );
      bball.position.set(-1.68, 0.24, 3.45);
      const baseball = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.65 })
      );
      baseball.position.set(-2.22, 0.11, 3.48);
      group.add(bat, bball, baseball);
      break;
    }

    case 'oilKingsPalace': {
      // Twin royal emerald & burgundy banners flanking the palace door
      const canolaBannerMat = new THREE.MeshStandardMaterial({ color: '#154132', roughness: 0.68 });
      const peanutBannerMat = new THREE.MeshStandardMaterial({ color: '#731d29', roughness: 0.68 });
      const bannerL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.38, 0.06), canolaBannerMat);
      bannerL.position.set(-1.08, 1.75, 2.16);
      const bannerR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.38, 0.06), peanutBannerMat);
      bannerR.position.set(1.08, 1.75, 2.16);
      const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.08), goldMat);
      trimL.position.set(-1.08, 2.42, 2.17);
      const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.08), goldMat);
      trimR.position.set(1.08, 2.42, 2.17);
      group.add(bannerL, bannerR, trimL, trimR);

      // Left lawn: Monumental Solid-Gold Oil Barrel ("CANOLA GOLD")!
      const barrelPed = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 1.05), canolaBannerMat);
      barrelPed.position.set(-2.1, 0.11, 3.25);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.12, 16), goldMat);
      barrel.position.set(-2.1, 0.78, 3.25);
      barrel.castShadow = true;
      for (const ry of [0.46, 0.78, 1.1]) {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.032, 8, 18), darkMat);
        hoop.rotation.x = Math.PI / 2;
        hoop.position.set(-2.1, ry, 3.25);
        group.add(hoop);
      }
      group.add(barrelPed, barrel);

      // Right lawn: Royal Gold Bullion Pyramid & Golden Oil Amphora on burgundy velvet plinth!
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 0.92), peanutBannerMat);
      plinth.position.set(2.1, 0.14, 3.25);
      group.add(plinth);
      const barCoords: Array<[number, number, number]> = [
        [-0.24, 0.36, 0.1],
        [0.24, 0.36, 0.1],
        [0, 0.36, -0.18],
        [0, 0.52, -0.02],
      ];
      for (const [bx, by, bz] of barCoords) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.22), goldMat);
        bar.position.set(2.1 + bx, by, 3.25 + bz);
        bar.castShadow = true;
        group.add(bar);
      }
      const amphora = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), goldMat);
      amphora.scale.set(0.9, 1.35, 0.9);
      amphora.position.set(2.55, 0.56, 3.15);
      group.add(amphora);
      break;
    }

    case 'brotherHouse': {
      // Gable emblem: 256 brass concierge bell + twin knit heart badge!
      const bellCrest = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), goldMat);
      bellCrest.position.set(0, 4.22, 2.4);
      const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.06, 14), darkMat);
      bellBase.position.set(0, 4.2, 2.4);
      const bellBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10), goldMat);
      bellBtn.position.set(0, 4.48, 2.4);
      group.add(bellCrest, bellBase, bellBtn);

      // Left lawn: 皓皓兔's tidy 256 Parcel Rack + brass service bell pedestal!
      const parcelStand = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.58, 0.62), woodMat);
      parcelStand.position.set(-2.05, 0.29, 3.2);
      parcelStand.castShadow = true;
      const boxMat = new THREE.MeshStandardMaterial({ color: '#cfa26d', roughness: 0.85 });
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.36), boxMat);
      p1.position.set(-2.22, 0.74, 3.18);
      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.3), boxMat);
      p2.position.set(-2.18, 1.02, 3.18);
      p2.rotation.y = 0.22;
      const miniBell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), goldMat);
      miniBell.position.set(-1.74, 0.6, 3.26);
      group.add(parcelStand, p1, p2, miniBell);

      // Right lawn: 哥哥兔's wooden 10/F Sushi Noren Signpost + neat sweeping broom!
      const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.68, 8), woodMat);
      sPost.position.set(2.0, 0.84, 3.2);
      const sBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 8), woodMat);
      sBar.rotation.z = Math.PI / 2;
      sBar.position.set(2.38, 1.56, 3.2);
      const norenMat = new THREE.MeshStandardMaterial({ color: '#1b3149', roughness: 0.82 });
      for (let i = 0; i < 3; i++) {
        const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.04), norenMat);
        cloth.position.set(2.1 + i * 0.28, 1.28, 3.2);
        group.add(cloth);
      }
      const broomStick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.38, 8), woodMat);
      broomStick.position.set(1.66, 0.72, 3.06);
      broomStick.rotation.z = -0.18;
      const broomHead = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.34, 8),
        new THREE.MeshStandardMaterial({ color: '#dec37c', roughness: 0.9 })
      );
      broomHead.position.set(1.54, 0.17, 3.06);
      group.add(sPost, sBar, broomStick, broomHead);
      break;
    }
  }
}

export function buildRabbitHomesExterior(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  cottageDoors: CottageDoorSpot[]
): Map<string, RabbitHomeExteriorRecord> {
  const records = new Map<string, RabbitHomeExteriorRecord>();

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#cac1b6', roughness: 0.94 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e8c468',
    metalness: 0.5,
    roughness: 0.32,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#242329', roughness: 0.62 });
  const pathStoneMat = new THREE.MeshStandardMaterial({ color: '#dfd3c1', roughness: 0.95 });
  const puffGeo = new THREE.SphereGeometry(0.28, 8, 8);

  RABBIT_HOME_SPECS.forEach((spec, idx) => {
    const group = new THREE.Group();
    const y = getTerrainHeight(spec.x, spec.z);
    group.position.set(spec.x, y - 0.08, spec.z);
    group.rotation.y = spec.rotY;
    group.scale.setScalar(spec.exteriorScale);

    const wallMat = new THREE.MeshStandardMaterial({
      map: createPlasterTexture(spec.wallColor, 200 + idx * 13),
      roughness: 0.88,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: createRoofShingleTexture(spec.roofColor),
      roughness: 0.8,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: spec.trimColor, roughness: 0.82 });
    const doorMat = new THREE.MeshStandardMaterial({ color: spec.doorColor, roughness: 0.78 });
    const accentMat = new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.76 });
    const windowGlowMat = new THREE.MeshStandardMaterial({
      color: '#fff4cb',
      emissive: '#ffd078',
      emissiveIntensity: 0.42,
      roughness: 0.25,
    });

    // Foundation plinth
    const base = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.48, 4.3), stoneMat);
    base.position.y = 0.24;
    base.receiveShadow = true;
    base.castShadow = true;
    group.add(base);

    // Main house walls
    const wallHeight = spec.archStyle === 'velvetLoft' ? 3.55 : 2.85;
    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.8, wallHeight, 4.0), wallMat);
    walls.position.y = 0.48 + wallHeight * 0.5;
    walls.castShadow = true;
    walls.receiveShadow = true;
    group.add(walls);

    // Roof tailored to architectural style
    if (spec.archStyle === 'thickFootDojo') {
      addPagodaRoof(group, roofMat, goldMat, 3.3);
    } else if (spec.archStyle === 'oilKingsPalace') {
      addPalaceDomeRoof(group, roofMat, goldMat, 3.32);
    } else if (spec.archStyle === 'velvetLoft') {
      // Sleek modern flat roof with overhang & accent coping
      const flatRoof = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.34, 4.65), roofMat);
      flatRoof.position.y = 4.18;
      flatRoof.castShadow = true;
      group.add(flatRoof);
      const coping = new THREE.Mesh(new THREE.BoxGeometry(5.52, 0.08, 4.72), accentMat);
      coping.position.y = 4.38;
      group.add(coping);
    } else if (spec.archStyle === 'fashionStudio') {
      // Chic slanted modern studio roof
      const slant = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.36, 4.9), roofMat);
      slant.position.set(0, 3.68, 0.05);
      slant.rotation.x = -0.16;
      slant.castShadow = true;
      group.add(slant);
    } else {
      addPitchedRoof(group, roofMat, 2.95, 2.15, 4.75, 3.28);
    }

    // Chimney + gentle animated smoke puffs (stronger when rabbit is home!)
    const chimneyPuffs: ChimneyPuff[] = [];
    if (
      spec.archStyle !== 'velvetLoft' &&
      spec.archStyle !== 'fashionStudio' &&
      spec.archStyle !== 'oilKingsPalace'
    ) {
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.85, 0.72), stoneMat);
      chimney.position.set(1.48, 4.5, -0.85);
      chimney.castShadow = true;
      group.add(chimney);

      for (let i = 0; i < 2; i++) {
        const puffMat = new THREE.MeshStandardMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: 0.32,
          roughness: 1,
        });
        const puff = new THREE.Mesh(puffGeo, puffMat);
        puff.userData.dynamicMatrix = true;
        group.add(puff);
        chimneyPuffs.push({
          mesh: puff,
          mat: puffMat,
          origin: new THREE.Vector3(1.48, 5.55, -0.85),
          phase: i * 0.5 + idx * 0.13,
        });
      }
    }

    // Fine detail subgroup hidden automatically when camera is far away (LOD)
    const detailGroup = new THREE.Group();
    group.add(detailGroup);
    for (const p of chimneyPuffs) {
      detailGroup.add(p.mesh);
    }

    // Front door + frame + brass knob + awning
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.98, 0.16), trimMat);
    doorFrame.position.set(0, 1.46, 2.02);
    group.add(doorFrame);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.82, 0.18), doorMat);
    door.position.set(0, 1.42, 2.05);
    door.castShadow = true;
    group.add(door);

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), goldMat);
    knob.position.set(0.34, 1.38, 2.17);
    group.add(knob);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.85), accentMat);
    awning.position.set(0, 2.55, 2.34);
    awning.rotation.x = 0.2;
    awning.castShadow = true;
    group.add(awning);

    // Readable custom nameplate sign right above the porch awning!
    const signBack = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.72, 0.1), trimMat);
    signBack.position.set(0, 3.06, 2.32);
    signBack.castShadow = true;
    detailGroup.add(signBack);

    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.26, 0.62),
      new THREE.MeshStandardMaterial({
        map: createHomeSignTexture(spec),
        roughness: 0.48,
      })
    );
    signFace.position.set(0, 3.06, 2.38);
    detailGroup.add(signFace);

    // Front windows with shutters
    for (const sx of [-1.52, 1.52]) {
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.98, 0.14), trimMat);
      wFrame.position.set(sx, 1.95, 2.02);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.78, 0.16), windowGlowMat);
      pane.position.set(sx, 1.95, 2.04);
      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.18), trimMat);
      barV.position.set(sx, 1.95, 2.05);
      const barH = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.18), trimMat);
      barH.position.set(sx, 1.95, 2.05);
      group.add(wFrame, pane, barV, barH);
    }

    // Side windows
    for (const sx of [-1, 1]) {
      const sFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.92), trimMat);
      sFrame.position.set(sx * 2.42, 1.95, 0);
      const sPane = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.74, 0.74), windowGlowMat);
      sPane.position.set(sx * 2.43, 1.95, 0);
      group.add(sFrame, sPane);
    }

    // Porch lantern beside the door (glows warmly when occupied!)
    const lanternBulbMat = new THREE.MeshStandardMaterial({
      color: '#fff3c4',
      emissive: '#ffbe4d',
      emissiveIntensity: 0.4,
      roughness: 0.2,
    });
    const lanternBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), lanternBulbMat);
    lanternBulb.position.set(-0.84, 2.15, 2.26);
    group.add(lanternBulb);

    // Stone doorstep & garden stepping stones leading out toward the ring road
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.2, 0.85), stoneMat);
    step.position.set(0, 0.15, 2.45);
    step.receiveShadow = true;
    group.add(step);

    for (let s = 0; s < 3; s++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.07, 10), pathStoneMat);
      st.position.set((s % 2 === 0 ? -0.1 : 0.1), 0.04, 3.35 + s * 0.95);
      st.receiveShadow = true;
      detailGroup.add(st);
    }

    // Bespoke front-yard props & architectural flourishes for THIS rabbit!
    addSignatureExteriorDetails(detailGroup, spec, accentMat, trimMat, goldMat, darkMat);

    // Floating "🏠 在家" / "🎉 聚會中" badge positioned cleanly forward of porch & clear of all roofs/arches!
    // Placed on `group` (not `detailGroup`) so it stays legible from the ring road without clipping!
    const {
      sprite: occupiedSprite,
      mat: occupiedMat,
      setBadgeMode,
    } = createOccupiedBadgeSprite(spec.roofColor);
    occupiedSprite.position.set(0, 4.3, 3.72);
    occupiedSprite.userData.dynamicMatrix = true;
    group.add(occupiedSprite);

    // Dedicated circular Gathering Logo Medallion Stand + awning party lights at the doorway!
    const doorGatheringLogo = createDoorwayGatheringLogo(goldMat);
    group.add(doorGatheringLogo.root);

    parent.add(group);
    freezeStaticMatrices(group);

    // Register main house collider
    colliders.push({
      x: spec.x,
      z: spec.z,
      radius: spec.colliderRadius,
      height: 5.5 * spec.exteriorScale,
    });

    // Compute world-space door spot & yard rest spot
    const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.rotY);
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.rotY);

    // Keep door & yard spots cleanly outside (colliderRadius + agentRadius 0.45 + clearance 0.08)
    // so autonomous rabbits walk straight up instead of orbiting their own house collider.
    const doorDist = Math.max(3.55 * spec.exteriorScale, spec.colliderRadius + 0.72);
    const dx = spec.x + forward.x * doorDist;
    const dz = spec.z + forward.z * doorDist;
    const doorPos = new THREE.Vector3(dx, getTerrainHeight(dx, dz), dz);

    const doorSpot: CottageDoorSpot = {
      pos: doorPos,
      rotY: spec.rotY,
      hasBed: true,
      kind: 'rabbitHome',
      homeId: spec.homeId,
      ownerRabbitId: spec.rabbitId,
      ownerRabbitIds: spec.ownerIds,
    };
    cottageDoors.push(doorSpot);

    // Cozy front-yard resting spots (left & right of the garden walkway so roommates sit side-by-side!)
    const yardSide = 1.25 * spec.exteriorScale;
    const minYardRadius = spec.colliderRadius + 0.85;
    const minYardForward = Math.sqrt(Math.max(0, minYardRadius * minYardRadius - yardSide * yardSide));
    const yardForward = Math.max(3.75 * spec.exteriorScale, minYardForward);

    const yx0 = spec.x + forward.x * yardForward - right.x * yardSide;
    const yz0 = spec.z + forward.z * yardForward - right.z * yardSide;
    const yardRestPos = new THREE.Vector3(yx0, getTerrainHeight(yx0, yz0), yz0);
    const yardRestYaw = spec.rotY + 0.24;

    const yx1 = spec.x + forward.x * yardForward + right.x * yardSide;
    const yz1 = spec.z + forward.z * yardForward + right.z * yardSide;
    const yardRestPos2 = new THREE.Vector3(yx1, getTerrainHeight(yx1, yz1), yz1);
    const yardRestYaw2 = spec.rotY - 0.24;
    const yardRestSpots = [
      { pos: yardRestPos, yaw: yardRestYaw },
      { pos: yardRestPos2, yaw: yardRestYaw2 },
    ];

    let isOccupied = false;
    let gatheringActivity: HomeGatheringActivity | null = null;
    let isDetailVisible = true;

    const record: RabbitHomeExteriorRecord = {
      spec,
      group,
      doorSpot,
      houseCenter: new THREE.Vector3(spec.x, y, spec.z),
      yardRestPos,
      yardRestYaw,
      yardRestSpots,
      setOccupied(occupied: boolean) {
        isOccupied = occupied;
      },
      setGathering(activity: HomeGatheringActivity | null) {
        gatheringActivity = activity;
        setBadgeMode(activity);
        doorGatheringLogo.setActivity(activity);
      },
      setLod(visible: boolean, detailVisible: boolean) {
        group.visible = visible;
        isDetailVisible = visible && detailVisible;
        detailGroup.visible = isDetailVisible;
      },
      update(dt: number, elapsed: number, baseWindowFactor: number) {
        if (!group.visible) return;
        const isParty = gatheringActivity !== null;
        const activeLit = isOccupied || isParty;
        const targetGlow = isParty
          ? Math.max(1.18, baseWindowFactor * 1.35)
          : isOccupied
            ? Math.max(0.85, baseWindowFactor * 1.15)
            : baseWindowFactor * 0.55;
        windowGlowMat.emissiveIntensity = THREE.MathUtils.lerp(
          windowGlowMat.emissiveIntensity,
          targetGlow,
          Math.min(1, dt * 4)
        );
        lanternBulbMat.emissiveIntensity = isParty
          ? 1.45 + Math.sin(elapsed * 5.2 + idx) * 0.3
          : isOccupied
            ? 1.1 + Math.sin(elapsed * 3.2 + idx) * 0.18
            : baseWindowFactor * 0.65;

        // Keep floating status & doorway gathering logo smooth even at medium LOD distance!
        setBadgeMode(gatheringActivity);
        doorGatheringLogo.setActivity(gatheringActivity);

        const targetOpacity = activeLit ? 0.98 : 0;
        occupiedMat.opacity = THREE.MathUtils.lerp(
          occupiedMat.opacity,
          targetOpacity,
          Math.min(1, dt * 5)
        );
        occupiedSprite.visible = occupiedMat.opacity > 0.02;
        if (occupiedSprite.visible) {
          const bounceAmp = isParty ? 0.12 : 0.07;
          const bounceSpeed = isParty ? 3.6 : 2.1;
          occupiedSprite.position.y = (isParty ? 4.38 : 4.3) + Math.sin(elapsed * bounceSpeed + idx) * bounceAmp;
          occupiedSprite.position.z = isParty ? 3.76 : 3.68;
        }

        if (isParty) {
          doorGatheringLogo.medallionPivot.position.y = 1.88 + Math.sin(elapsed * 3.2 + idx) * 0.07;
          doorGatheringLogo.medallionPivot.rotation.y = Math.sin(elapsed * 1.6 + idx) * 0.28;
          for (let b = 0; b < doorGatheringLogo.bulbMats.length; b++) {
            doorGatheringLogo.bulbMats[b].emissiveIntensity =
              0.75 + Math.sin(elapsed * 5.0 + b * 1.05 + idx) * 0.45;
          }
        }

        if (!isDetailVisible) return;

        for (const p of chimneyPuffs) {
          const cycle = (elapsed * (isParty ? 0.36 : isOccupied ? 0.28 : 0.16) + p.phase) % 1;
          p.mesh.position.set(
            p.origin.x + Math.sin(elapsed * 0.9 + p.phase * 6) * 0.22,
            p.origin.y + cycle * 1.85,
            p.origin.z + Math.cos(elapsed * 0.7 + p.phase * 5) * 0.14
          );
          const sc = 0.5 + cycle * 1.05;
          p.mesh.scale.setScalar(sc);
          p.mat.opacity = Math.sin(cycle * Math.PI) * (isParty ? 0.55 : isOccupied ? 0.45 : 0.18);
        }
      },
    };

    records.set(spec.homeId, record);
    for (const ownerId of spec.ownerIds) {
      records.set(ownerId, record);
    }
  });

  return records;
}
