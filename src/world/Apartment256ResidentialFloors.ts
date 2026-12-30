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
  /** Unique per-floor interactive attraction (5/F Champagne & Fireplace Mood, 4/F Tatami Matcha, 3/F Mini Arcade). */
  featureSpot: THREE.Vector3;
  getFeaturePrompt: () => string;
  triggerFeature: () => string;
  /** Resident seated beside the player's sofa seat (for turn-by-turn SeatedChatterSystem). */
  getSofaResident: () => RabbitActor | null;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  onEnter: (excludeRabbitId: string, rabbits: readonly RabbitActor[]) => void;
  onLeave: () => void;
  getDialogueClouds: () => LobbyDialogueCloudEntry[];
  update: (
    dt: number,
    elapsed: number,
    playerSleeping: boolean,
    cameraPos?: THREE.Vector3,
    isInSeatedChat?: (actor: RabbitActor) => boolean
  ) => void;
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
  isSofaBuddy: boolean;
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

// ============================================================================
// SHARED PROCEDURAL TEXTURES & ARCHITECTURAL HELPERS
// ============================================================================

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

function createHerringboneWalnutTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#5e4332';
  ctx.fillRect(0, 0, size, size);
  const tones = ['#6c4e3a', '#573d2d', '#755640', '#4f3728'];
  const step = 64;
  for (let y = -step; y < size + step; y += step) {
    for (let x = -step; x < size + step; x += step) {
      const idx = Math.abs((x / step + y / step) | 0) % tones.length;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = tones[idx];
      ctx.fillRect(0, 0, step * 0.96, step * 0.44);
      ctx.strokeStyle = 'rgba(30,18,10,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, step * 0.96, step * 0.44);
      ctx.fillStyle = tones[(idx + 2) % tones.length];
      ctx.fillRect(0, step * 0.48, step * 0.96, step * 0.44);
      ctx.strokeRect(0, step * 0.48, step * 0.96, step * 0.44);
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.4, 2.6);
  return tex;
}

function createMarbleTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f6f3ee';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(175, 162, 145, 0.35)';
  ctx.lineWidth = 3;
  for (let v = 0; v < 9; v++) {
    ctx.beginPath();
    let x = v * 58;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < size) {
      y += 40;
      x += Math.sin(y * 0.02 + v) * 26;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTatamiTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cfc798';
  ctx.fillRect(0, 0, size, size);
  // Fine woven rush grass lines
  for (let y = 0; y < size; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(155,148,92,0.22)' : 'rgba(255,250,220,0.16)';
    ctx.fillRect(0, y, size, 2);
  }
  // Classic dark pine-green tatami cloth borders (縁) dividing 2x2 mats
  ctx.fillStyle = '#3c5442';
  ctx.fillRect(0, 0, size, 16);
  ctx.fillRect(0, size - 16, size, 16);
  ctx.fillRect(0, 0, 16, size);
  ctx.fillRect(size - 16, 0, 16, size);
  ctx.fillRect(size / 2 - 8, 0, 16, size);
  ctx.fillRect(0, size / 2 - 8, size, 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShojiScreenTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  // Warm sunlit washi paper gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fff9eb');
  grad.addColorStop(0.55, '#f6ebd2');
  grad.addColorStop(1, '#e8d8b7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Soft bamboo silhouette shadow behind the paper!
  ctx.fillStyle = 'rgba(128, 152, 114, 0.22)';
  ctx.fillRect(92, 40, 14, h - 40);
  ctx.fillRect(390, 65, 11, h - 65);
  for (const [bx, by, rot] of [
    [115, 125, -0.5],
    [130, 155, -0.2],
    [76, 170, 0.6],
    [372, 145, 0.5],
    [412, 185, -0.45],
  ]) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Wooden kumiko lattice grid
  ctx.strokeStyle = '#9c7852';
  ctx.lineWidth = 7;
  for (let x = 0; x <= w; x += w / 6) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += h / 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCalligraphyScrollTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  // Brocade silk border
  ctx.fillStyle = '#5c735e';
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = '#f8f2e2';
  ctx.fillRect(24, 52, 208, 408);
  // Subtle ink wash mountain
  ctx.fillStyle = 'rgba(70, 82, 74, 0.14)';
  ctx.beginPath();
  ctx.moveTo(24, 420);
  ctx.lineTo(100, 320);
  ctx.lineTo(165, 375);
  ctx.lineTo(232, 295);
  ctx.lineTo(232, 460);
  ctx.lineTo(24, 460);
  ctx.closePath();
  ctx.fill();
  // Bold brush calligraphy 「茶 禪」
  ctx.fillStyle = '#252320';
  ctx.font = 'bold 96px "Noto Serif TC", "Songti TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('靜', 128, 175);
  ctx.fillText('茶', 128, 305);
  // Red artist chop seal
  ctx.fillStyle = '#b9342c';
  ctx.fillRect(54, 375, 28, 28);
  ctx.fillStyle = '#fff5ea';
  ctx.font = 'bold 16px serif';
  ctx.fillText('兔', 68, 390);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLoftBrickWallTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e7ddd3';
  ctx.fillRect(0, 0, size, size);
  const brickH = 32;
  const brickW = 86;
  const palette = ['#dfa895', '#e4b7a4', '#d89b87', '#e9c3b2', '#e0b09e'];
  for (let row = 0; row < size / brickH; row++) {
    const offset = (row % 2) * (brickW / 2);
    for (let col = -1; col < size / brickW + 1; col++) {
      const idx = Math.abs(row * 7 + col * 3) % palette.length;
      ctx.fillStyle = palette[idx];
      ctx.fillRect(col * brickW + offset + 3, row * brickH + 3, brickW - 6, brickH - 6);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 1.15);
  return tex;
}

function createNordicGeoRugTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#faf2e6';
  ctx.fillRect(0, 0, size, size);
  const colors = ['#e88a7b', '#87c7b5', '#efc15c', '#7fa8d4'];
  const cols = 4;
  const rows = 4;
  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = colors[(r + c) % colors.length];
      ctx.beginPath();
      ctx.moveTo(c * cw + cw * 0.5, r * ch + 12);
      ctx.lineTo((c + 1) * cw - 12, (r + 1) * ch - 12);
      ctx.lineTo(c * cw + 12, (r + 1) * ch - 12);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#d98878';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, size - 14, size - 14);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkylinePanoramaTexture(nightMode: boolean): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (nightMode) {
    grad.addColorStop(0, '#0d182e');
    grad.addColorStop(0.55, '#1d3258');
    grad.addColorStop(0.85, '#4c3e68');
    grad.addColorStop(1, '#201e34');
  } else {
    grad.addColorStop(0, '#2a4a7a');
    grad.addColorStop(0.42, '#7d7ca6');
    grad.addColorStop(0.75, '#f2a470');
    grad.addColorStop(1, '#ffd58e');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Stars or golden sunset disc
  if (nightMode) {
    ctx.fillStyle = '#fff5cc';
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 173) % (w - 20)) + 10;
      const sy = ((i * 67) % 175) + 12;
      const sr = i % 4 === 0 ? 2.6 : 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crescent moon
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(820, 78, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#152544';
    ctx.beginPath();
    ctx.arc(832, 72, 24, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const sunGrad = ctx.createRadialGradient(780, 225, 10, 780, 225, 110);
    sunGrad.addColorStop(0, 'rgba(255, 248, 210, 0.95)');
    sunGrad.addColorStop(0.5, 'rgba(255, 195, 120, 0.45)');
    sunGrad.addColorStop(1, 'rgba(255, 175, 100, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(640, 90, 280, 260);
  }

  // Harbor silhouette skyline with warm lit office & penthouse windows
  const towers: Array<[number, number, number]> = [
    [16, 62, 165],
    [88, 78, 210],
    [176, 54, 145],
    [240, 92, 255],
    [342, 64, 190],
    [416, 86, 235],
    [514, 70, 175],
    [594, 98, 265],
    [704, 62, 160],
    [776, 84, 215],
    [872, 68, 180],
    [950, 60, 150],
  ];
  for (const [tx, tw, th] of towers) {
    ctx.fillStyle = nightMode ? '#141e33' : '#26314a';
    ctx.fillRect(tx, h - th, tw, th);
    // Warm golden skyscraper windows
    for (let wy = h - th + 16; wy < h - 22; wy += 18) {
      for (let wx = tx + 8; wx < tx + tw - 12; wx += 14) {
        if ((wx * 7 + wy * 13) % 5 === 0) continue;
        ctx.fillStyle =
          (wx + wy) % 3 === 0 ? 'rgba(255, 224, 138, 0.85)' : 'rgba(182, 225, 255, 0.65)';
        ctx.fillRect(wx, wy, 7, 10);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTvScreenTexture(theme: 'skyview' | 'nordic'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d')!;

  if (theme === 'skyview') {
    const grad = ctx.createLinearGradient(0, 0, 512, 288);
    grad.addColorStop(0, '#132036');
    grad.addColorStop(0.55, '#3b5882');
    grad.addColorStop(1, '#e89c6a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 288);
    ctx.fillStyle = 'rgba(18, 26, 40, 0.82)';
    const heights = [75, 120, 95, 145, 110, 165, 90, 130, 85, 105];
    heights.forEach((h, i) => ctx.fillRect(16 + i * 48, 260 - h, 38, h));
    ctx.fillStyle = '#ffe599';
    ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
    ctx.fillText('256 PENTHOUSE · 5/F OLED CINEMA', 22, 48);
    ctx.fillStyle = '#a8e6ff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('NOW PLAYING: VICTORIA HARBOUR SUNSET 4K 🌅', 22, 82);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, 288);
    grad.addColorStop(0, '#5ea8e6');
    grad.addColorStop(0.74, '#c7ecff');
    grad.addColorStop(0.75, '#72bd68');
    grad.addColorStop(1, '#4f9446');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 288);
    ctx.fillStyle = '#1f293b';
    ctx.font = 'bold 23px monospace';
    ctx.fillText('SUPER BUNNY CO-OP · P1 & P2 READY!', 22, 36);
    ctx.fillStyle = '#e89643';
    ctx.fillRect(110, 152, 84, 26);
    ctx.fillRect(275, 116, 102, 26);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.arc(325, 88, 16, 0, Math.PI * 2);
    ctx.fill();
    // P1 & P2 pixel bunnies!
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(132, 116, 26, 36);
    ctx.fillRect(134, 96, 8, 20);
    ctx.fillRect(148, 96, 8, 20);
    ctx.fillStyle = '#ffd1dc';
    ctx.fillRect(298, 80, 26, 36);
    ctx.fillRect(300, 60, 8, 20);
    ctx.fillRect(314, 60, 8, 20);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildResidentialElevatorBay(
  parent: THREE.Group,
  roomW: number,
  floorLabel: string,
  zPos = 0.9,
  accentHex = '#d8b464'
): THREE.Vector3 {
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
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

  const surround = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.6, 0.14), accentMat);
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
  ctx.strokeStyle = accentHex;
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

  const callPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.04), accentMat);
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

function updateRoomWallCutaway(
  cameraPos: THREE.Vector3 | undefined,
  roomW: number,
  roomD: number,
  roomH: number,
  walls: {
    left: THREE.Group;
    right: THREE.Group;
    back: THREE.Group;
    front: THREE.Group;
    ceiling: THREE.Group;
  }
): void {
  if (cameraPos) {
    walls.left.visible = cameraPos.x >= -roomW / 2 + 1.0;
    walls.right.visible = cameraPos.x <= roomW / 2 - 1.0;
    walls.back.visible = cameraPos.z >= -roomD / 2 + 1.0;
    walls.front.visible = cameraPos.z <= roomD / 2 - 1.0;
    walls.ceiling.visible = cameraPos.y <= roomH - 0.25;
  } else {
    walls.left.visible = true;
    walls.right.visible = true;
    walls.back.visible = true;
    walls.front.visible = false;
    walls.ceiling.visible = true;
  }
}

function updateZzzSprites(
  sprites: THREE.Sprite[],
  playerSleeping: boolean,
  elapsed: number,
  bedX: number,
  bedTopY: number,
  bedZ: number
): void {
  for (let i = 0; i < sprites.length; i++) {
    const sp = sprites[i];
    const mat = sp.material as THREE.SpriteMaterial;
    if (!playerSleeping) {
      mat.opacity = 0;
      sp.visible = false;
      continue;
    }
    sp.visible = true;
    const cycle = (elapsed * 0.42 + i / sprites.length) % 1;
    sp.position.set(
      bedX + Math.sin(elapsed * 1.4 + i * 1.7) * 0.25,
      bedTopY + 0.65 + cycle * 1.25,
      bedZ - 0.1
    );
    const s = 0.24 + cycle * 0.22;
    sp.scale.set(s, s, 1);
    mat.opacity = Math.sin(cycle * Math.PI) * 0.88;
  }
}

// ============================================================================
// 5/F — SKYVIEW LUXURY PENTHOUSE SUITE (景觀輕奢住宅套房 · 王柏然 & 梁敏嬋)
// Layout: Back Panoramic Harbour Glass Curtain Wall + Back-Left Marble Wine Bar +
//         Center Velvet Sectional & Marble Fireplace/OLED TV +
//         Back-Right Designer Glass Handbag Wardrobe + Front-Right Canopy King Bed!
// ============================================================================

const FOUNDER_FLOOR5_DUETS: Record<'zh-TW' | 'en', Array<[string, string]>> = {
  'zh-TW': [
    [
      '老婆，256 五樓呢間景觀輕奢套房開住壁爐睇維港日落，正到唔想出街～ 🔥🏙️',
      '係呀～仲有我個玻璃名牌手袋櫃同雲石香檳吧，成間酒店總統套房咁！👜🥂',
    ],
    [
      '一陣落 G/F 大堂搵皓皓兔拎包裹，順便睇下哥哥兔有冇又欺負細佬～ 📦🔔',
      '哈哈記得買杯 8/F 楊枝甘露上嚟，喺張絲絨梳化邊歎邊睇戲呀老公！🍮💛',
    ],
    [
      '喺左邊個雲石香檳吧可以轉做浪漫星空夜景模式，超有情調㗎～ 🌃✨',
      '有你陪住，無論日落定星空，5/F 套房都係最幸福嘅家 💕🏡',
    ],
  ],
  en: [
    [
      'Babe, cozying up by the marble fireplace with this 5/F harbour view is unbeatable~ 🔥🏙️',
      'Right?! Plus my lit glass handbag showcase and champagne bar—pure penthouse luxury! 👜🥂',
    ],
    [
      'Let’s pop down to G/F later to grab our parcels from HaoHao at reception~ 📦🔔',
      'Ooh and grab mango pomelo sago from 8/F for our velvet sofa movie night! 🍮💛',
    ],
    [
      'Flip the switch at the marble bar on the left for Starry Night Fireplace Mode~ 🌃✨',
      'Sunset or starry night, 5/F feels like home whenever you’re here 💕🏡',
    ],
  ],
};

export function buildApartment256Floor5Interior(): Apartment256ResidentialFloorInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 12.6;
  const roomD = 9.4;
  const roomH = 4.1;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  const floorMat = new THREE.MeshStandardMaterial({
    map: createHerringboneWalnutTexture(),
    roughness: 0.45,
  });
  const marbleTex = createMarbleTexture();
  const marbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.24 });
  const navyWallMat = new THREE.MeshStandardMaterial({ color: '#263448', roughness: 0.82 });
  const creamWallMat = new THREE.MeshStandardMaterial({ color: '#f3efe7', roughness: 0.86 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: '#4d3527', roughness: 0.52 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#e0bc66',
    metalness: 0.78,
    roughness: 0.22,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#1e222a',
    metalness: 0.62,
    roughness: 0.3,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#fbf9f4', roughness: 0.72 });
  const velvetSofaMat = createFabricMaterial({ color: '#1f4452', roughness: 0.84, sheen: 0.38 });
  const goldPillowMat = createFabricMaterial({ color: '#deb864', roughness: 0.78 });
  const rosePillowMat = createFabricMaterial({ color: '#d88c9a', roughness: 0.8 });

  const bedBlanketStyle: SleepBlanketStyle = {
    baseColor: '#1f3b52',
    accentColor: '#e8c468',
    pattern: 'quilted',
    cuffColor: '#fffaf2',
  };
  const bedDuvetMat = createFabricMaterial({
    map: getBedDuvetTexture(bedBlanketStyle),
    roughness: 0.84,
    sheen: 0.35,
  });

  // Floor & Ceiling with recessed brass cove light molding
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.2, 0.16, roomD + 0.2),
    creamWallMat
  );
  ceiling.position.y = roomH + 0.08;
  const coveMat = new THREE.MeshStandardMaterial({
    color: '#fff4d4',
    emissive: '#ffd584',
    emissiveIntensity: 0.9,
  });
  const coveFrame = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.05, 6.8), coveMat);
  coveFrame.position.set(0, roomH - 0.03, 0);
  const coveInner = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.07, 6.4), creamWallMat);
  coveInner.position.set(0, roomH - 0.04, 0);
  ceilingGroup.add(ceiling, coveFrame, coveInner);

  // Walls (deep navy accent back wall + warm stone side walls + vertical brass strips)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), navyWallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWallGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), creamWallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), creamWallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWallGroup.add(rightWall);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), creamWallMat);
  frontWall.position.set(0, roomH / 2, roomD / 2);
  frontWallGroup.add(frontWall);

  for (const bx of [-5.8, -2.85, 2.55, 5.8]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, roomH, 0.05), brassMat);
    strip.position.set(bx, roomH / 2, -roomD / 2 + 0.14);
    backWallGroup.add(strip);
  }

  // Brushed-gold Elevator Bay on left wall
  const elevatorSpot = buildResidentialElevatorBay(leftWallGroup, roomW, '5', 0.9, '#e0bc66');

  // Grand Floor-to-Ceiling Panoramic Harbour Glass Curtain Wall (center-back!)
  const sunsetTex = createSkylinePanoramaTexture(false);
  const nightSkyTex = createSkylinePanoramaTexture(true);
  const skyPaneMat = new THREE.MeshStandardMaterial({
    map: sunsetTex,
    emissiveMap: sunsetTex,
    emissive: new THREE.Color('#fff0d8'),
    emissiveIntensity: 0.62,
    roughness: 0.15,
  });
  const skyFrame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.05, 0.12), darkMetalMat);
  skyFrame.position.set(-0.2, 1.92, -roomD / 2 + 0.14);
  const skyPane = new THREE.Mesh(new THREE.PlaneGeometry(4.96, 2.86), skyPaneMat);
  skyPane.position.set(-0.2, 1.92, -roomD / 2 + 0.21);
  // Sleek dark mullions
  for (const mx of [-1.75, 1.35]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.9, 0.08), darkMetalMat);
    mullion.position.set(mx, 1.92, -roomD / 2 + 0.23);
    backWallGroup.add(mullion);
  }
  backWallGroup.add(skyFrame, skyPane);

  // Split AC unit on right wall
  const acUnit = createWallAcUnit('24°C');
  acUnit.rotation.y = -Math.PI / 2;
  acUnit.position.set(roomW / 2 - 0.24, 3.35, 1.45);
  rightWallGroup.add(acUnit);

  // =========================================================================
  // ZONE 1: CENTER-BACK LUXURY VELVET LOUNGE & MARBLE FIREPLACE HEARTH
  // =========================================================================
  const loungeX = -0.85;
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.024, 3.8),
    createFabricMaterial({ color: '#ece5d8', roughness: 0.92 })
  );
  rug.position.set(loungeX, 0.012, -0.35);
  const rugBorder = new THREE.Mesh(
    new THREE.BoxGeometry(4.56, 0.016, 3.96),
    createFabricMaterial({ color: '#c8a65a', roughness: 0.85 })
  );
  rugBorder.position.set(loungeX, 0.008, -0.35);
  root.add(rugBorder, rug);

  // Plush Deep-Teal Velvet Sectional Sofa facing +Z toward Fireplace & OLED TV!
  const sofaZ = -2.45;
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(loungeX, 0, sofaZ);
  root.add(sofaGroup);

  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.34, 1.06), velvetSofaMat);
  sofaBase.position.y = 0.22;
  sofaBase.castShadow = true;
  const sofaCushion = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.16, 0.88), velvetSofaMat);
  sofaCushion.position.set(0, 0.42, 0.04); // top = 0.50!
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.76, 0.24), velvetSofaMat);
  sofaBack.position.set(0, 0.76, -0.4);
  for (const ax of [-1.66, 1.66]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 1.06), velvetSofaMat);
    arm.position.set(ax, 0.45, 0);
    sofaGroup.add(arm);
  }
  // Chaise extension on the right edge of sectional
  const chaise = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.44, 0.78), velvetSofaMat);
  chaise.position.set(1.22, 0.26, 0.78);
  sofaGroup.add(chaise);
  for (const [px, mat] of [
    [-1.25, goldPillowMat],
    [1.25, rosePillowMat],
  ] as Array<[number, THREE.Material]>) {
    const pill = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.18), mat);
    pill.position.set(px, 0.68, -0.2);
    pill.rotation.z = px > 0 ? -0.15 : 0.15;
    sofaGroup.add(pill);
  }
  // Sleek brass feet
  for (const fx of [-1.58, 1.58]) {
    for (const fz of [-0.4, 0.4]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.08, 8), brassMat);
      foot.position.set(fx, 0.04, fz);
      sofaGroup.add(foot);
    }
  }
  sofaGroup.add(sofaBase, sofaCushion, sofaBack);

  // Round Marble & Brass Coffee Table with Champagne Bucket & Flutes
  const ctZ = -0.3;
  const ctTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.055, 24), marbleMat);
  ctTop.position.set(loungeX, 0.42, ctZ);
  ctTop.castShadow = true;
  const ctRim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 8, 28), brassMat);
  ctRim.rotation.x = Math.PI / 2;
  ctRim.position.set(loungeX, 0.42, ctZ);
  const ctBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.4, 16), brassMat);
  ctBase.position.set(loungeX, 0.2, ctZ);
  // Gold ice bucket + green champagne bottle + two flutes
  const iceBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.18, 14), brassMat);
  iceBucket.position.set(loungeX - 0.15, 0.54, ctZ - 0.05);
  const champBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.048, 0.28, 12),
    new THREE.MeshStandardMaterial({ color: '#1c4d2e', roughness: 0.22, metalness: 0.2 })
  );
  champBottle.position.set(loungeX - 0.15, 0.64, ctZ - 0.05);
  champBottle.rotation.z = 0.22;
  const fluteMat = new THREE.MeshStandardMaterial({
    color: '#fff4c8',
    transparent: true,
    opacity: 0.78,
    roughness: 0.12,
  });
  for (const [fx, fz] of [
    [0.18, -0.06],
    [0.28, 0.12],
  ]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.032, 0.12, 8), brassMat);
    stem.position.set(loungeX + fx, 0.51, ctZ + fz);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.015, 0.12, 10), fluteMat);
    cup.position.set(loungeX + fx, 0.61, ctZ + fz);
    root.add(stem, cup);
  }
  root.add(ctTop, ctRim, ctBase, iceBucket, champBottle);

  // Modern Calacatta Marble Fireplace Hearth + Flickering Flames + 75" OLED Cinema TV!
  const fpZ = 2.05;
  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.92, 0.64), marbleMat);
  hearthBase.position.set(loungeX, 0.46, fpZ);
  hearthBase.castShadow = true;
  const hearthMantel = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.08, 0.72), brassMat);
  hearthMantel.position.set(loungeX, 0.95, fpZ);
  const firebox = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.46, 0.12), darkMetalMat);
  firebox.position.set(loungeX, 0.46, fpZ - 0.3);
  root.add(hearthBase, hearthMantel, firebox);

  // Animated 3D Fireplace Flames!
  const fireFlames: Array<{ mesh: THREE.Mesh; baseX: number; baseH: number; phase: number }> = [];
  const flameMatOuter = new THREE.MeshBasicMaterial({
    color: '#ff7b24',
    transparent: true,
    opacity: 0.9,
  });
  const flameMatInner = new THREE.MeshBasicMaterial({
    color: '#ffe078',
    transparent: true,
    opacity: 0.92,
  });
  for (let i = 0; i < 5; i++) {
    const fx = loungeX - 0.48 + i * 0.24;
    const h = 0.22 + (i % 2) * 0.08;
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, h, 8),
      i % 2 === 0 ? flameMatOuter : flameMatInner
    );
    flame.position.set(fx, 0.36 + h / 2, fpZ - 0.35);
    root.add(flame);
    fireFlames.push({ mesh: flame, baseX: fx, baseH: h, phase: i * 1.4 });
  }
  const fireLight = new THREE.PointLight('#ff9b42', 1.2, 6.5, 1.8);
  fireLight.position.set(loungeX, 0.65, fpZ - 0.65);
  root.add(fireLight);

  // 75" Floating OLED TV above the marble fireplace mantel (facing -Z toward sofa!)
  const tvBezel = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.32, 0.07), darkMetalMat);
  tvBezel.position.set(loungeX, 1.78, fpZ);
  const tvTex = createTvScreenTexture('skyview');
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.26, 1.22),
    new THREE.MeshStandardMaterial({
      map: tvTex,
      emissiveMap: tvTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.62,
      roughness: 0.16,
    })
  );
  tvScreen.rotation.y = Math.PI;
  tvScreen.position.set(loungeX, 1.78, fpZ - 0.04);
  root.add(tvBezel, tvScreen);

  // Sculptural Brass Ring Chandelier hanging over the lounge
  const chandelierCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), brassMat);
  chandelierCord.position.set(loungeX, roomH - 0.36, ctZ);
  const ringMat = new THREE.MeshStandardMaterial({
    color: '#fff4d4',
    emissive: '#ffcf74',
    emissiveIntensity: 1.15,
    metalness: 0.4,
    roughness: 0.25,
  });
  const chRingBig = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.032, 10, 32), ringMat);
  chRingBig.rotation.x = Math.PI / 2;
  chRingBig.position.set(loungeX, roomH - 0.78, ctZ);
  const chRingSmall = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 10, 26), ringMat);
  chRingSmall.rotation.x = Math.PI / 2 + 0.16;
  chRingSmall.position.set(loungeX, roomH - 0.96, ctZ);
  ceilingGroup.add(chandelierCord, chRingBig, chRingSmall);

  // =========================================================================
  // ZONE 2: BACK-LEFT MARBLE CHAMPAGNE & WINE BAR (Interactive Sunset/Night Switch!)
  // =========================================================================
  const barX = -4.65;
  const barZ = -3.05;
  const barCounter = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.96, 0.78), marbleMat);
  barCounter.position.set(barX, 0.48, barZ);
  barCounter.castShadow = true;
  const barBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.82), brassMat);
  barBrassTrim.position.set(barX, 0.97, barZ);
  root.add(barCounter, barBrassTrim);

  // Backlit wine display shelf mounted on back wall behind the bar
  const shelfBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 1.45, 0.08),
    new THREE.MeshStandardMaterial({
      color: '#fff1d0',
      emissive: '#ffcf7c',
      emissiveIntensity: 0.65,
      roughness: 0.4,
    })
  );
  shelfBack.position.set(barX, 2.05, -roomD / 2 + 0.18);
  backWallGroup.add(shelfBack);
  const bottleColors = ['#1f5932', '#6b1c2a', '#d99838', '#2a4a70', '#8c2d3c', '#235e3a'];
  for (let row = 0; row < 2; row++) {
    const sy = 1.62 + row * 0.62;
    const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.05, 0.28), walnutMat);
    shelfBoard.position.set(barX, sy, -roomD / 2 + 0.28);
    backWallGroup.add(shelfBoard);
    for (let b = 0; b < 5; b++) {
      const bx = barX - 0.68 + b * 0.34;
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.045, 0.28, 10),
        new THREE.MeshStandardMaterial({
          color: bottleColors[(row * 3 + b) % bottleColors.length],
          roughness: 0.2,
          metalness: 0.25,
        })
      );
      bottle.position.set(bx, sy + 0.17, -roomD / 2 + 0.3);
      backWallGroup.add(bottle);
    }
  }
  // Glowing Brass Mood Dimmer Switch Pedestal on bar counter
  const dimmerOrbMat = new THREE.MeshStandardMaterial({
    color: '#ffe8a8',
    emissive: '#ffbf54',
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const dimmerLamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), dimmerOrbMat);
  dimmerLamp.position.set(barX + 0.68, 1.15, barZ);
  const dimmerStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.06, 0.12, 10), brassMat);
  dimmerStem.position.set(barX + 0.68, 1.03, barZ);
  root.add(dimmerLamp, dimmerStem);

  // Celebratory champagne sparkle bursts when toggling mood mode
  const barSparkles: Array<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number }> = [];
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffe588', transparent: true, opacity: 0.9 });
  for (let i = 0; i < 10; i++) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), sparkMat);
    sp.visible = false;
    root.add(sp);
    barSparkles.push({ mesh: sp, vx: 0, vy: 0, vz: 0, life: 0 });
  }

  // =========================================================================
  // ZONE 3: BACK-RIGHT DESIGNER GLASS WARDROBE & HANDBAG SHOWCASE!
  // =========================================================================
  const wardX = 4.35;
  const wardZ = -3.75;
  const wardCase = new THREE.Mesh(new THREE.BoxGeometry(2.85, 2.55, 0.78), walnutMat);
  wardCase.position.set(wardX, 1.28, wardZ);
  wardCase.castShadow = true;
  const wardGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.68, 2.32, 0.04),
    new THREE.MeshStandardMaterial({
      color: '#e8f6ff',
      transparent: true,
      opacity: 0.24,
      roughness: 0.1,
    })
  );
  wardGlass.position.set(wardX, 1.28, wardZ + 0.4);
  const wardLightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(2.62, 0.05, 0.06),
    new THREE.MeshStandardMaterial({
      color: '#fff4d8',
      emissive: '#ffd884',
      emissiveIntensity: 1.15,
    })
  );
  wardLightStrip.position.set(wardX, 2.42, wardZ + 0.34);
  root.add(wardCase, wardGlass, wardLightStrip);

  // Miniature luxury designer handbags displayed inside the lit showcase!
  const bagColors = ['#d96b82', '#e8c468', '#f5eee4', '#385878', '#b84b3c'];
  for (let i = 0; i < bagColors.length; i++) {
    const bx = wardX - 1.0 + i * 0.5;
    const by = i % 2 === 0 ? 1.55 : 0.85;
    const bagBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.22, 0.14),
      new THREE.MeshStandardMaterial({ color: bagColors[i], roughness: 0.42 })
    );
    bagBody.position.set(bx, by, wardZ + 0.16);
    const bagHandle = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 6, 12, Math.PI), brassMat);
    bagHandle.position.set(bx, by + 0.11, wardZ + 0.16);
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), brassMat);
    clasp.position.set(bx, by + 0.02, wardZ + 0.24);
    root.add(bagBody, bagHandle, clasp);
  }

  // =========================================================================
  // ZONE 4: FRONT-RIGHT HOTEL-STYLE CANOPY KING BED SUITE!
  // =========================================================================
  const bedX = 4.05;
  const bedZ = 1.45;
  const bedW = 2.45;
  const bedL = 2.55;
  const bedTopY = 0.56;
  const duvetTopY = bedTopY + 0.11;
  const bedHeadZ = bedZ - bedL / 2 + 0.56;

  const bedGroup = new THREE.Group();
  bedGroup.position.set(bedX, 0, bedZ);
  root.add(bedGroup);

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.18, 0.36, bedL + 0.18), velvetSofaMat);
  bedFrame.position.y = 0.18;
  bedFrame.castShadow = true;
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.32, 1.45, 0.18), velvetSofaMat);
  headboard.position.set(0, 0.78, -bedL / 2 - 0.04);
  const headTrim = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.38, 0.06, 0.22), brassMat);
  headTrim.position.set(0, 1.52, -bedL / 2 - 0.04);
  // Four sleek brass canopy posts + top rail
  for (const cx of [-bedW / 2 - 0.06, bedW / 2 + 0.06]) {
    for (const cz of [-bedL / 2 - 0.06, bedL / 2 + 0.06]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.55, 8), brassMat);
      post.position.set(cx, 1.28, cz);
      bedGroup.add(post);
    }
  }
  const railFront = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.16, 0.04, 0.04), brassMat);
  railFront.position.set(0, 2.55, bedL / 2 + 0.06);
  const railBack = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.16, 0.04, 0.04), brassMat);
  railBack.position.set(0, 2.55, -bedL / 2 - 0.06);
  const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, bedL + 0.16), brassMat);
  railLeft.position.set(-bedW / 2 - 0.06, 2.55, 0);
  const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, bedL + 0.16), brassMat);
  railRight.position.set(bedW / 2 + 0.06, 2.55, 0);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.24, bedL), whiteMat);
  mattress.position.y = 0.44;
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.06, 0.13, bedL * 0.72), bedDuvetMat);
  duvet.position.set(0, bedTopY + 0.045, bedL * 0.14);
  for (const px of [-0.58, 0.58]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 0.48), whiteMat);
    pillow.position.set(px, bedTopY + 0.07, -bedL / 2 + 0.42);
    pillow.rotation.x = 0.12;
    bedGroup.add(pillow);
  }
  bedGroup.add(bedFrame, headboard, headTrim, railFront, railBack, railLeft, railRight, mattress, duvet);

  // Floating Zzz sprites
  const zzzSprites = [createZzzSprite(), createZzzSprite(), createZzzSprite()];
  zzzSprites.forEach((s) => root.add(s));

  // Lighting (dynamically shifts between Golden Sunset & Starry Fireplace Night!)
  const hemiLight = new THREE.HemisphereLight('#fff6e8', '#7d695c', 1.15);
  root.add(hemiLight);
  const mainSpot = addIndoorShadowSpotLight(
    root,
    '#ffe8c4',
    2.5,
    17,
    1.35,
    [0.2, 3.85, -0.2],
    [0.2, 0.3, -0.2]
  );

  // Founders 王柏然 & 梁敏嬋 relaxing on the velvet sectional!
  const wangResident = new FounderWangDoll();
  const leungResident = new FounderLeungDoll();
  wangResident.root.position.set(loungeX - 0.96, 0.07, sofaZ + 0.08);
  wangResident.root.rotation.set(0, 0.18, 0);
  leungResident.root.position.set(loungeX + 0.96, 0.14, sofaZ + 0.08);
  leungResident.root.rotation.set(0, -0.18, 0);
  root.add(wangResident.root, leungResident.root);

  let romanticNightMode = false;
  let founderTimer = 1.6;
  let founderStep = 0;
  let pendingLeungText = '';
  let pendingLeungTimer = 0;

  const applySkyviewMood = (): void => {
    const tex = romanticNightMode ? nightSkyTex : sunsetTex;
    skyPaneMat.map = tex;
    skyPaneMat.emissiveMap = tex;
    skyPaneMat.emissiveIntensity = romanticNightMode ? 0.85 : 0.62;
    skyPaneMat.needsUpdate = true;
    hemiLight.intensity = romanticNightMode ? 0.62 : 1.15;
    mainSpot.intensity = romanticNightMode ? 1.45 : 2.5;
    coveMat.emissiveIntensity = romanticNightMode ? 1.35 : 0.9;
    ringMat.emissiveIntensity = romanticNightMode ? 1.6 : 1.15;
    dimmerOrbMat.emissive.set(romanticNightMode ? '#7ec8ff' : '#ffbf54');
  };

  const colliders: CircleCollider[] = [
    { x: loungeX - 1.0, z: sofaZ, radius: 0.85 },
    { x: loungeX + 1.0, z: sofaZ, radius: 0.85 },
    { x: loungeX + 1.22, z: sofaZ + 0.78, radius: 0.58 },
    { x: loungeX, z: ctZ, radius: 0.72 },
    { x: loungeX - 0.75, z: fpZ, radius: 0.68 },
    { x: loungeX + 0.75, z: fpZ, radius: 0.68 },
    { x: barX - 0.45, z: barZ, radius: 0.68 },
    { x: barX + 0.45, z: barZ, radius: 0.68 },
    { x: wardX - 0.7, z: wardZ, radius: 0.75 },
    { x: wardX + 0.7, z: wardZ, radius: 0.75 },
    { x: bedX, z: bedZ, radius: 1.52 },
  ];

  return {
    floorId: 'floor5',
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.9),
    elevatorSpot,
    sofaSpot: new THREE.Vector3(loungeX, 0, sofaZ + 1.18),
    sofaSeatSurface: new THREE.Vector3(loungeX, 0.5, sofaZ + 0.06),
    sofaSeatYaw: 0,
    bedSpot: new THREE.Vector3(bedX - 0.1, 0, bedZ + bedL / 2 + 0.68),
    bedBlanketStyle,
    getBedSleepPos(scale = 1, out = new THREE.Vector3()) {
      return out.set(bedX, duvetTopY + 0.27 * scale, bedHeadZ + 1.66 * scale);
    },
    featureSpot: new THREE.Vector3(barX + 0.25, 0, barZ + 1.18),
    getFeaturePrompt() {
      const isZh = getLocale() === 'zh-TW';
      if (romanticNightMode) {
        return isZh
          ? '按 E 切換回日落景觀燈光 🌅🥂'
          : 'Press E — Switch to Golden Sunset Mode 🌅🥂';
      }
      return isZh
        ? '按 E 開啟星空壁爐浪漫模式 🌃🔥🥂'
        : 'Press E — Activate Starry Fireplace Mode 🌃🔥🥂';
    },
    triggerFeature() {
      romanticNightMode = !romanticNightMode;
      applySkyviewMood();
      for (let i = 0; i < barSparkles.length; i++) {
        const s = barSparkles[i];
        const a = (i / barSparkles.length) * Math.PI * 2;
        s.mesh.visible = true;
        s.mesh.position.set(barX + 0.4, 1.12, barZ);
        s.vx = Math.cos(a) * (0.45 + Math.random() * 0.45);
        s.vy = 1.1 + Math.random() * 0.9;
        s.vz = Math.sin(a) * (0.45 + Math.random() * 0.45);
        s.life = 1.15;
      }
      const isZh = getLocale() === 'zh-TW';
      return romanticNightMode
        ? isZh
          ? '叮～切換做星空夜景＋暖笠笠壁爐模式！成間 5/F 套房超浪漫～ 🌃🔥🥂'
          : 'Click~ Switched to Starry Harbour Night & Cozy Fireplace Mode! Pure penthouse romance~ 🌃🔥🥂'
        : isZh
          ? '拉開窗簾！金色維港日落景觀返嚟啦～ 🌅🏙️✨'
          : 'Golden harbour sunset mode restored! Look at that 5/F skyline glow~ 🌅🏙️✨';
    },
    getSofaResident() {
      return null;
    },
    roomHalfW: roomW / 2 - 0.68,
    roomHalfD: roomD / 2 - 0.68,
    colliders,
    onEnter() {
      founderTimer = 1.5;
      pendingLeungText = '';
      pendingLeungTimer = 0;
    },
    onLeave() {},
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      return [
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
        },
      ];
    },
    update(dt: number, elapsed: number, playerSleeping: boolean, cameraPos?: THREE.Vector3) {
      updateRoomWallCutaway(cameraPos, roomW, roomD, roomH, {
        left: leftWallGroup,
        right: rightWallGroup,
        back: backWallGroup,
        front: frontWallGroup,
        ceiling: ceilingGroup,
      });

      // Animate dancing marble fireplace flames!
      const boost = romanticNightMode ? 1.38 : 1.0;
      for (const f of fireFlames) {
        const flick = 0.8 + Math.sin(elapsed * 11 + f.phase) * 0.22 + Math.cos(elapsed * 17 + f.phase) * 0.1;
        f.mesh.scale.set(0.95 + Math.sin(elapsed * 9 + f.phase) * 0.12, flick * boost, 1);
        f.mesh.position.y = 0.36 + (f.baseH * flick * boost) / 2;
      }
      fireLight.intensity = (romanticNightMode ? 2.1 : 1.1) + Math.sin(elapsed * 13) * 0.25;

      // Update bar champagne sparkles
      for (const s of barSparkles) {
        if (s.life <= 0) continue;
        s.life -= dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.vy -= 1.6 * dt;
        s.mesh.rotation.y += dt * 4;
        s.mesh.scale.setScalar(Math.max(0.01, s.life));
        if (s.life <= 0) s.mesh.visible = false;
      }

      const loc = getLocale();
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

      updateZzzSprites(zzzSprites, playerSleeping, elapsed, bedX, bedTopY, bedZ);
    },
  };
}

// ============================================================================
// 4/F — JAPANDI MATCHA & LO-FI APARTMENT (日系無印溫馨住宅 · 和室榻榻米＋黑膠唱片)
// Layout: Back-Right Raised Tatami Tea Room (Chabudai, Matcha Whisk & Steaming Kettle) +
//         Back-Left MUJI Oak Bookshelf, Spinning Vinyl Turntable & Low Linen Sofa +
//         Front-Right Ultra-Low Cedar Futon Bed & Paper Andon Lamp +
//         Front-Left Zen Bonsai Bench & Swaying Glass Wind Chime!
// ============================================================================

const FLOOR4_CANDIDATE_IDS = ['clover', 'plum', 'maple', 'shaggy', 'velvet', 'aiba'];

const FLOOR4_RESIDENT_LINES: Record<'zh-TW' | 'en', string[]> = {
  'zh-TW': [
    '256 四樓呢個和室榻榻米茶席好治癒，坐喺座布団飲宇治抹茶一流～ 🍵🎋',
    '聽住隔離部黑膠唱片機慢慢轉、播住 Lo-Fi 音樂，成個下午都唔想郁～ 💿🎶',
    '張超低身日系原木地板床配格仔棉被，午睡真係舒服到飛起呀～ 🛏️☁️',
    '試下過去和室茶枱親手點碗抹茶，啲茶香飄晒成間屋㗎！✨🍵',
  ],
  en: [
    'This 4/F raised Tatami tea room is pure zen—sipping Uji matcha on a zabuton~ 🍵🎋',
    'Listening to the vinyl turntable spin warm lo-fi beats all afternoon~ 💿🎶',
    'That low cedar futon platform bed and sage gingham quilt are dangerously cozy~ 🛏️☁️',
    'Try whisking fresh matcha at the Tatami table—the aroma fills the whole flat! ✨🍵',
  ],
};

export function buildApartment256Floor4Interior(): Apartment256ResidentialFloorInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 12.6;
  const roomD = 9.4;
  const roomH = 4.0;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  const hinokiFloorMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture('#dfc9a3', '#c2a57a'),
    roughness: 0.7,
  });
  const plasterWallMat = new THREE.MeshStandardMaterial({ color: '#f7f3e8', roughness: 0.9 });
  const sageWallMat = new THREE.MeshStandardMaterial({ color: '#e8eee3', roughness: 0.88 });
  const oakMat = new THREE.MeshStandardMaterial({ color: '#b48d61', roughness: 0.6 });
  const darkCedarMat = new THREE.MeshStandardMaterial({ color: '#6e5238', roughness: 0.65 });
  const linenSofaMat = createFabricMaterial({ color: '#ebe3d3', roughness: 0.92 });
  const matchaFabricMat = createFabricMaterial({ color: '#6f9c76', roughness: 0.88 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#fbf9f2', roughness: 0.8 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#2b2d2f', metalness: 0.5, roughness: 0.5 });

  const bedBlanketStyle: SleepBlanketStyle = {
    baseColor: '#75a17d',
    accentColor: '#f6f2e6',
    pattern: 'gingham',
    cuffColor: '#fffaf2',
  };
  const bedDuvetMat = createFabricMaterial({
    map: getBedDuvetTexture(bedBlanketStyle),
    roughness: 0.88,
    sheen: 0.25,
  });

  // Floor & Timber-beamed Ceiling
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), hinokiFloorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.2, 0.16, roomD + 0.2), plasterWallMat);
  ceiling.position.y = roomH + 0.08;
  ceilingGroup.add(ceiling);
  // Exposed Japanese cedar ceiling beams
  for (const bx of [-3.6, 0, 3.6]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, roomD), oakMat);
    beam.position.set(bx, roomH - 0.08, 0);
    ceilingGroup.add(beam);
  }

  // Walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), sageWallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWallGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), plasterWallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), plasterWallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWallGroup.add(rightWall);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), plasterWallMat);
  frontWall.position.set(0, roomH / 2, roomD / 2);
  frontWallGroup.add(frontWall);

  // Warm oak-trimmed Elevator Bay
  const elevatorSpot = buildResidentialElevatorBay(leftWallGroup, roomW, '4', 0.9, '#b48d61');

  // Glowing Shoji Sliding Paper Screen Wall on back-right behind Tatami room!
  const shojiTex = createShojiScreenTexture();
  const shojiScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 2.65),
    new THREE.MeshStandardMaterial({
      map: shojiTex,
      emissiveMap: shojiTex,
      emissive: new THREE.Color('#fff5dc'),
      emissiveIntensity: 0.52,
      roughness: 0.65,
    })
  );
  shojiScreen.position.set(3.25, 1.85, -roomD / 2 + 0.16);
  const shojiFrame = new THREE.Mesh(new THREE.BoxGeometry(4.56, 2.8, 0.08), oakMat);
  shojiFrame.position.set(3.25, 1.85, -roomD / 2 + 0.11);
  backWallGroup.add(shojiFrame, shojiScreen);

  // Framed Calligraphy Hanging Scroll (掛軸 「靜茶」) on right wall beside Tatami!
  const scrollMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 1.72),
    new THREE.MeshStandardMaterial({ map: createCalligraphyScrollTexture(), roughness: 0.78 })
  );
  scrollMesh.rotation.y = -Math.PI / 2;
  scrollMesh.position.set(roomW / 2 - 0.15, 2.1, -2.2);
  const scrollRollerTop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.98, 10), darkCedarMat);
  scrollRollerTop.rotation.x = Math.PI / 2;
  scrollRollerTop.position.set(roomW / 2 - 0.16, 2.96, -2.2);
  const scrollRollerBot = scrollRollerTop.clone();
  scrollRollerBot.position.y = 1.24;
  rightWallGroup.add(scrollMesh, scrollRollerTop, scrollRollerBot);

  // Split AC (gentle 25°C)
  const acUnit = createWallAcUnit('25°C');
  acUnit.position.set(-0.35, 3.35, -roomD / 2 + 0.24);
  backWallGroup.add(acUnit);

  // =========================================================================
  // ZONE 1: BACK-RIGHT RAISED TATAMI TEA ROOM (和室榻榻米茶席 — Interactive Matcha!)
  // =========================================================================
  const tatamiX = 3.35;
  const tatamiZ = -2.2;
  const tatamiH = 0.14;
  const tatamiDeck = new THREE.Mesh(new THREE.BoxGeometry(4.9, tatamiH, 4.4), oakMat);
  tatamiDeck.position.set(tatamiX, tatamiH / 2, tatamiZ);
  tatamiDeck.receiveShadow = true;
  const tatamiTop = new THREE.Mesh(
    new THREE.PlaneGeometry(4.74, 4.24),
    new THREE.MeshStandardMaterial({ map: createTatamiTexture(), roughness: 0.88 })
  );
  tatamiTop.rotation.x = -Math.PI / 2;
  tatamiTop.position.set(tatamiX, tatamiH + 0.004, tatamiZ);
  tatamiTop.receiveShadow = true;
  root.add(tatamiDeck, tatamiTop);

  // Low Hinoki Chabudai Tea Table on the Tatami
  const chabudai = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.07, 1.15), oakMat);
  chabudai.position.set(tatamiX, tatamiH + 0.36, tatamiZ);
  chabudai.castShadow = true;
  root.add(chabudai);
  for (const lx of [-0.62, 0.62]) {
    for (const lz of [-0.44, 0.44]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.08), oakMat);
      leg.position.set(tatamiX + lx, tatamiH + 0.18, tatamiZ + lz);
      root.add(leg);
    }
  }
  const teaTableTopY = tatamiH + 0.395;

  // Ceremonial Matcha Bowl (茶碗), Bamboo Whisk (茶筅), Cast-Iron Tetsubin Kettle & Wagashi!
  const chawan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.075, 0.09, 16),
    new THREE.MeshStandardMaterial({ color: '#39463e', roughness: 0.62 })
  );
  chawan.position.set(tatamiX - 0.25, teaTableTopY + 0.045, tatamiZ + 0.08);
  const matchaLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.015, 16),
    new THREE.MeshStandardMaterial({ color: '#6ea842', roughness: 0.35 })
  );
  matchaLiquid.position.set(tatamiX - 0.25, teaTableTopY + 0.085, tatamiZ + 0.08);
  const chasenWhisk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.02, 0.13, 10),
    new THREE.MeshStandardMaterial({ color: '#dec38a', roughness: 0.72 })
  );
  chasenWhisk.position.set(tatamiX - 0.04, teaTableTopY + 0.065, tatamiZ + 0.18);
  chasenWhisk.rotation.z = 0.28;
  // Cast-iron tetsubin kettle
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), ironMat);
  kettle.scale.set(1, 0.78, 1);
  kettle.position.set(tatamiX + 0.28, teaTableTopY + 0.085, tatamiZ - 0.14);
  const kettleHandle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 6, 14, Math.PI), ironMat);
  kettleHandle.position.set(tatamiX + 0.28, teaTableTopY + 0.12, tatamiZ - 0.14);
  // Wagashi sweets plate (sakura mochi + matcha cake)
  const wagashiPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.2), darkCedarMat);
  wagashiPlate.position.set(tatamiX + 0.24, teaTableTopY + 0.01, tatamiZ + 0.22);
  const sakuraMochi = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#f5a8ba', roughness: 0.6 })
  );
  sakuraMochi.scale.set(1.1, 0.65, 1);
  sakuraMochi.position.set(tatamiX + 0.17, teaTableTopY + 0.045, tatamiZ + 0.22);
  const matchaCake = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.06, 0.085),
    new THREE.MeshStandardMaterial({ color: '#649e47', roughness: 0.62 })
  );
  matchaCake.position.set(tatamiX + 0.31, teaTableTopY + 0.05, tatamiZ + 0.22);
  root.add(chawan, matchaLiquid, chasenWhisk, kettle, kettleHandle, wagashiPlate, sakuraMochi, matchaCake);

  // Two woven Zabuton floor cushions flanking the Chabudai
  for (const [zx, zz] of [
    [tatamiX, tatamiZ - 0.98],
    [tatamiX, tatamiZ + 0.98],
  ]) {
    const zabuton = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.68), matchaFabricMat);
    zabuton.position.set(zx, tatamiH + 0.045, zz);
    root.add(zabuton);
  }

  // Hanging Pleated Washi Paper Lantern (和紙提灯) over Tatami room
  const lanternCord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.9, 6), darkCedarMat);
  lanternCord.position.set(tatamiX, roomH - 0.45, tatamiZ);
  const washiMat = new THREE.MeshStandardMaterial({
    color: '#fff6e2',
    emissive: '#ffdf9e',
    emissiveIntensity: 0.95,
    roughness: 0.72,
  });
  const washiLantern = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), washiMat);
  washiLantern.scale.set(1.05, 0.85, 1.05);
  washiLantern.position.set(tatamiX, roomH - 1.05, tatamiZ);
  ceilingGroup.add(lanternCord, washiLantern);

  // Rising matcha & kettle steam puffs!
  const teaSteamPuffs: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }> = [];
  const steamMat = new THREE.MeshBasicMaterial({
    color: '#f8fff2',
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), steamMat);
    const bx = i < 3 ? tatamiX - 0.25 : tatamiX + 0.28;
    const bz = i < 3 ? tatamiZ + 0.08 : tatamiZ - 0.14;
    puff.position.set(bx, teaTableTopY + 0.16, bz);
    root.add(puff);
    teaSteamPuffs.push({ mesh: puff, baseX: bx, baseZ: bz, phase: i * 0.23 });
  }
  let matchaBrewBurstTimer = 0;

  // =========================================================================
  // ZONE 2: BACK-LEFT MUJI BOOKSHELF, SPINNING VINYL LO-FI TURNTABLE & LINEN SOFA
  // =========================================================================
  // MUJI Modular Oak Bookshelf along back-left wall
  const shelfX = -2.45;
  const shelfZ = -4.22;
  const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.35, 0.44), oakMat);
  shelfFrame.position.set(shelfX, 1.18, shelfZ);
  shelfFrame.castShadow = true;
  root.add(shelfFrame);
  const bookPalette = ['#7aa686', '#e0b36a', '#c97b63', '#6b8da6', '#d8cfc0', '#9ab89e'];
  for (let row = 0; row < 3; row++) {
    const by = 0.56 + row * 0.66;
    for (let col = 0; col < 8; col++) {
      const bW = 0.1 + (col % 3) * 0.04;
      const bH = 0.34 + ((row + col) % 3) * 0.07;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(bW, bH, 0.24),
        new THREE.MeshStandardMaterial({
          color: bookPalette[(row * 5 + col) % bookPalette.length],
          roughness: 0.72,
        })
      );
      book.position.set(shelfX - 1.25 + col * 0.34, by, shelfZ + 0.16);
      root.add(book);
    }
  }

  // Spinning Wooden Vinyl Record Player & Lo-Fi Hi-Fi Credenza (against left wall!)
  const credX = -5.45;
  const credZ = -2.25;
  const credenza = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.78, 1.78), oakMat);
  credenza.position.set(credX, 0.39, credZ);
  credenza.castShadow = true;
  const ttPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.54), darkCedarMat);
  ttPlinth.position.set(credX, 0.82, credZ);
  // Rotating vinyl record!
  const vinylGroup = new THREE.Group();
  vinylGroup.position.set(credX, 0.87, credZ);
  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.015, 22),
    new THREE.MeshStandardMaterial({ color: '#1a1c20', roughness: 0.28, metalness: 0.35 })
  );
  const vinylLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.018, 16),
    new THREE.MeshStandardMaterial({ color: '#7aa686', roughness: 0.55 })
  );
  const vinylMarker = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.02, 0.016),
    new THREE.MeshStandardMaterial({ color: '#f5e4b0', roughness: 0.4 })
  );
  vinylMarker.position.x = 0.08;
  vinylGroup.add(vinylDisc, vinylLabel, vinylMarker);
  // Hi-Fi wooden bookshelf speakers flanking the turntable
  for (const sz of [-0.62, 0.62]) {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.32), darkCedarMat);
    spk.position.set(credX, 0.99, credZ + sz);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.03, 14), ironMat);
    cone.rotation.z = Math.PI / 2;
    cone.position.set(credX + 0.16, 1.0, credZ + sz);
    root.add(spk, cone);
  }
  root.add(credenza, ttPlinth, vinylGroup);

  // Floating golden Lo-Fi music notes drifting up from the vinyl turntable!
  const lofiNotes: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const noteMat = new THREE.MeshBasicMaterial({ color: '#7aa686', transparent: true, opacity: 0.78 });
  for (let i = 0; i < 3; i++) {
    const note = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), noteMat);
    note.position.set(credX + 0.1, 1.25 + i * 0.35, credZ);
    root.add(note);
    lofiNotes.push({ mesh: note, phase: i * 0.33 });
  }

  // Low MUJI Oatmeal Linen Sofa facing +Z (Resident #1 sits left, Player sits beside!)
  const sofaX = -2.25;
  const sofaZ = -2.25;
  const lofiRug = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.02, 2.85),
    createFabricMaterial({ color: '#e6e1d3', roughness: 0.95 })
  );
  lofiRug.position.set(sofaX, 0.01, -1.25);
  root.add(lofiRug);

  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(sofaX, 0, sofaZ);
  root.add(sofaGroup);
  const sFrame = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.24, 0.96), oakMat);
  sFrame.position.y = 0.18;
  const sCushion = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.18, 0.86), linenSofaMat);
  sCushion.position.set(0, 0.39, 0.03); // top = 0.48!
  const sBack = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.56, 0.22), linenSofaMat);
  sBack.position.set(0, 0.68, -0.34);
  for (const ax of [-1.42, 1.42]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.92), oakMat);
    arm.position.set(ax, 0.36, 0);
    sofaGroup.add(arm);
  }
  const sPillow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.16), matchaFabricMat);
  sPillow.position.set(1.02, 0.62, -0.18);
  sPillow.rotation.z = -0.14;
  sofaGroup.add(sFrame, sCushion, sBack, sPillow);

  // Low oak coffee table in front of MUJI sofa with ceramic matcha mug & open book
  const lowTable = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.06, 0.68), oakMat);
  lowTable.position.set(sofaX, 0.34, -0.55);
  const ltLegL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.54), oakMat);
  ltLegL.position.set(sofaX - 0.52, 0.16, -0.55);
  const ltLegR = ltLegL.clone();
  ltLegR.position.x = sofaX + 0.52;
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.048, 0.1, 12),
    new THREE.MeshStandardMaterial({ color: '#6f9c76', roughness: 0.45 })
  );
  mug.position.set(sofaX + 0.24, 0.42, -0.55);
  const openBook = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.24), whiteMat);
  openBook.position.set(sofaX - 0.24, 0.39, -0.52);
  openBook.rotation.y = 0.18;
  root.add(lowTable, ltLegL, ltLegR, mug, openBook);

  // =========================================================================
  // ZONE 3: FRONT-RIGHT ULTRA-LOW JAPANESE FUTON PLATFORM BED (すのこベッド)
  // =========================================================================
  const bedX = 3.85;
  const bedZ = 1.95;
  const bedW = 2.3;
  const bedL = 2.55;
  const bedTopY = 0.36; // Sleek ultra-low Japanese timber deck bed!
  const duvetTopY = bedTopY + 0.1;
  const bedHeadZ = bedZ - bedL / 2 + 0.56;

  const bedGroup = new THREE.Group();
  bedGroup.position.set(bedX, 0, bedZ);
  root.add(bedGroup);
  const bedDeck = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.32, 0.16, bedL + 0.28), oakMat);
  bedDeck.position.y = 0.08;
  bedDeck.castShadow = true;
  const futonMat = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.2, bedL), whiteMat);
  futonMat.position.y = 0.26;
  const futonDuvet = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.04, 0.12, bedL * 0.72), bedDuvetMat);
  futonDuvet.position.set(0, bedTopY + 0.04, bedL * 0.14);
  for (const px of [-0.52, 0.52]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.44), whiteMat);
    p.position.set(px, bedTopY + 0.05, -bedL / 2 + 0.42);
    bedGroup.add(p);
  }
  bedGroup.add(bedDeck, futonMat, futonDuvet);

  // Glowing Japanese Wooden Andon Floor Lamp (行灯) beside the futon bed
  const andonX = bedX - bedW / 2 - 0.55;
  const andonZ = bedZ - bedL / 2 + 0.38;
  const andonFrame = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.62, 0.38), oakMat);
  andonFrame.position.set(andonX, 0.31, andonZ);
  const andonGlow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.4), washiMat);
  andonGlow.position.set(andonX, 0.32, andonZ);
  root.add(andonFrame, andonGlow);

  // =========================================================================
  // ZONE 4: FRONT-LEFT ZEN BONSAI BENCH & SWAYING GLASS WIND CHIME (風鈴)
  // =========================================================================
  const zenX = -1.95;
  const zenZ = 3.55;
  const zenBench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.76), oakMat);
  zenBench.position.set(zenX, 0.21, zenZ);
  zenBench.castShadow = true;
  root.add(zenBench);

  // Sculpted Japanese Bonsai Tree in ceramic tray!
  const bonsaiTray = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.12, 0.38),
    new THREE.MeshStandardMaterial({ color: '#45544d', roughness: 0.65 })
  );
  bonsaiTray.position.set(zenX - 0.45, 0.48, zenZ);
  const bonsaiTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.42, 8), darkCedarMat);
  bonsaiTrunk.position.set(zenX - 0.45, 0.72, zenZ);
  bonsaiTrunk.rotation.z = -0.22;
  const bonsaiLeafMat = new THREE.MeshStandardMaterial({ color: '#4d8254', roughness: 0.72 });
  for (const [bx, by, bz, br] of [
    [-0.32, 0.96, 0, 0.24],
    [-0.62, 0.86, 0.04, 0.18],
    [-0.44, 1.08, -0.04, 0.19],
  ]) {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(br, 10, 8), bonsaiLeafMat);
    pad.scale.set(1.25, 0.55, 1.05);
    pad.position.set(zenX + bx, by, zenZ + bz);
    root.add(pad);
  }
  // Mini raked Zen pebble tray beside bonsai
  const zenSand = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.06, 0.42),
    new THREE.MeshStandardMaterial({ color: '#ede7d8', roughness: 0.9 })
  );
  zenSand.position.set(zenX + 0.55, 0.45, zenZ);
  const zenRock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.09, 0),
    new THREE.MeshStandardMaterial({ color: '#6b706d', roughness: 0.8 })
  );
  zenRock.position.set(zenX + 0.52, 0.52, zenZ);
  root.add(bonsaiTray, bonsaiTrunk, zenSand, zenRock);

  // Swaying Japanese Furin Glass Wind Chime (風鈴) hanging near front-left!
  const furinPivot = new THREE.Group();
  furinPivot.position.set(zenX + 0.95, 2.85, zenZ - 0.1);
  const furinBell = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#b9e8f5', transparent: true, opacity: 0.65, roughness: 0.12 })
  );
  furinBell.position.y = -0.18;
  const furinStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.34, 0.008),
    new THREE.MeshStandardMaterial({ color: '#f09ba8', roughness: 0.7 })
  );
  furinStrip.position.y = -0.48;
  furinPivot.add(furinBell, furinStrip);
  root.add(furinPivot);

  // Floating Zzz sprites
  const zzzSprites = [createZzzSprite(), createZzzSprite(), createZzzSprite()];
  zzzSprites.forEach((s) => root.add(s));

  // Soft warm Japandi daylight
  root.add(new THREE.HemisphereLight('#fffdf5', '#c9be9e', 1.2));
  addIndoorShadowSpotLight(root, '#fff0d2', 2.25, 16, 1.35, [0.5, 3.7, -0.4], [0.5, 0.3, -0.4]);

  // Borrowed live bunny residents: Slot 0 on MUJI Linen Sofa (chat buddy!), Slot 1 on Tatami Zabuton!
  const borrowed: BorrowedResident[] = [];
  const activeResidents: ActiveResidentSeat[] = [];
  const residentSlots = [
    { x: sofaX - 0.85, y: 0.48, z: sofaZ + 0.04, yaw: 0.22, isSofaBuddy: true },
    { x: tatamiX, y: tatamiH + 0.09, z: tatamiZ - 0.98, yaw: 0, isSofaBuddy: false },
  ];

  const colliders: CircleCollider[] = [
    { x: sofaX - 0.85, z: sofaZ, radius: 0.78 },
    { x: sofaX + 0.85, z: sofaZ, radius: 0.78 },
    { x: sofaX, z: -0.55, radius: 0.62 },
    { x: credX, z: credZ, radius: 0.76 },
    { x: shelfX - 0.8, z: shelfZ, radius: 0.52 },
    { x: shelfX + 0.8, z: shelfZ, radius: 0.52 },
    { x: tatamiX, z: tatamiZ, radius: 0.85 },
    { x: tatamiX, z: tatamiZ - 0.98, radius: 0.46 },
    { x: bedX, z: bedZ, radius: 1.48 },
    { x: andonX, z: andonZ, radius: 0.35 },
    { x: zenX - 0.6, z: zenZ, radius: 0.62 },
    { x: zenX + 0.6, z: zenZ, radius: 0.62 },
  ];

  return {
    floorId: 'floor4',
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.9),
    elevatorSpot,
    sofaSpot: new THREE.Vector3(sofaX + 0.12, 0, sofaZ + 1.05),
    sofaSeatSurface: new THREE.Vector3(sofaX + 0.12, 0.48, sofaZ + 0.04),
    sofaSeatYaw: 0,
    bedSpot: new THREE.Vector3(bedX - 0.1, 0, bedZ + bedL / 2 + 0.65),
    bedBlanketStyle,
    getBedSleepPos(scale = 1, out = new THREE.Vector3()) {
      return out.set(bedX, duvetTopY + 0.27 * scale, bedHeadZ + 1.66 * scale);
    },
    featureSpot: new THREE.Vector3(tatamiX - 1.55, 0, tatamiZ + 0.35),
    getFeaturePrompt() {
      return getLocale() === 'zh-TW'
        ? '按 E 喺榻榻米親手點一碗宇治抹茶 🍵🎋'
        : 'Press E — Whisk Fresh Uji Matcha on the Tatami 🍵🎋';
    },
    triggerFeature() {
      matchaBrewBurstTimer = 4.5;
      return getLocale() === 'zh-TW'
        ? '刷刷刷～親手打出一碗香滑宇治抹茶配櫻餅，成間 4/F 和室茶香四溢！🍵🌸✨'
        : 'Whisk, whisk~ Frothy Uji matcha & sakura mochi ready—pure 4/F Japandi zen! 🍵🌸✨';
    },
    getSofaResident() {
      return activeResidents.find((r) => r.isSofaBuddy)?.actor ?? null;
    },
    roomHalfW: roomW / 2 - 0.68,
    roomHalfD: roomD / 2 - 0.68,
    colliders,
    onEnter(excludeRabbitId: string, rabbits: readonly RabbitActor[]) {
      borrowed.length = 0;
      activeResidents.length = 0;
      const pool = FLOOR4_CANDIDATE_IDS.map((id) =>
        rabbits.find((r) => r.doll.config.id === id)
      ).filter((r): r is RabbitActor => Boolean(r && isBorrowableResident(r, excludeRabbitId)));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      pool.slice(0, residentSlots.length).forEach((actor, idx) => {
        const slot = residentSlots[idx];
        borrowed.push({
          actor,
          pos: actor.doll.root.position.clone(),
          rot: actor.doll.root.rotation.clone(),
          visible: actor.doll.root.visible,
        });
        actor.doll.setSelected(false);
        actor.doll.root.visible = true;
        actor.doll.root.position.set(slot.x, slot.y - actor.doll.getSeatedRootOffset(), slot.z);
        actor.doll.root.rotation.set(0, slot.yaw, 0);
        activeResidents.push({
          actor,
          lineTimer: 1.5 + idx * 3.2,
          lineIndex: (idx * 2 + Math.floor(Math.random() * 4)) % FLOOR4_RESIDENT_LINES['zh-TW'].length,
          isSofaBuddy: slot.isSofaBuddy,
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
      return activeResidents.map((res) => ({
        id: res.actor.doll.config.id,
        name: res.actor.doll.config.name,
        furColor: res.actor.doll.config.furColor,
        shirtColor: res.actor.doll.config.shirtColor,
        visible: true,
        cloud: res.actor.dialogueCloud,
      }));
    },
    update(
      dt: number,
      elapsed: number,
      playerSleeping: boolean,
      cameraPos?: THREE.Vector3,
      isInSeatedChat?: (actor: RabbitActor) => boolean
    ) {
      updateRoomWallCutaway(cameraPos, roomW, roomD, roomH, {
        left: leftWallGroup,
        right: rightWallGroup,
        back: backWallGroup,
        front: frontWallGroup,
        ceiling: ceilingGroup,
      });

      // Spin the Lo-Fi vinyl turntable & drift notes gently!
      vinylGroup.rotation.y -= dt * 1.9;
      for (const n of lofiNotes) {
        const cycle = ((elapsed * 0.36 + n.phase) % 1 + 1) % 1;
        n.mesh.position.set(
          credX + 0.14 + Math.sin(elapsed * 2.1 + n.phase * 6) * 0.14,
          1.05 + cycle * 0.95,
          credZ + Math.cos(elapsed * 1.7 + n.phase * 6) * 0.1
        );
        n.mesh.rotation.y = elapsed * 2.2;
        n.mesh.scale.setScalar(Math.sin(cycle * Math.PI) * 1.05 + 0.05);
      }

      // Gently sway the glass Furin wind chime
      furinPivot.rotation.z = Math.sin(elapsed * 1.8) * 0.14;
      furinPivot.rotation.x = Math.cos(elapsed * 1.3) * 0.07;

      // Animate rising Matcha & Kettle steam puffs (boosted when player whisks matcha!)
      if (matchaBrewBurstTimer > 0) {
        matchaBrewBurstTimer = Math.max(0, matchaBrewBurstTimer - dt);
        chasenWhisk.rotation.z = 0.25 + Math.sin(elapsed * 22) * 0.32;
      } else {
        chasenWhisk.rotation.z = 0.28;
      }
      const steamBoost = matchaBrewBurstTimer > 0 ? 1.65 : 1.0;
      for (const p of teaSteamPuffs) {
        const cycle = ((elapsed * 0.45 * steamBoost + p.phase) % 1 + 1) % 1;
        p.mesh.position.set(
          p.baseX + Math.sin(elapsed * 2.0 + p.phase * 8) * 0.06,
          teaTableTopY + 0.14 + cycle * (0.55 * steamBoost),
          p.baseZ + Math.cos(elapsed * 1.8 + p.phase * 8) * 0.04
        );
        p.mesh.scale.setScalar((0.55 + cycle * 0.9) * (matchaBrewBurstTimer > 0 ? 1.25 : 0.9));
      }

      const loc = getLocale();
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
        const chatting = isInSeatedChat ? isInSeatedChat(res.actor) : false;
        if (!chatting) {
          res.lineTimer -= dt;
          if (res.lineTimer <= 0) {
            const pool = FLOOR4_RESIDENT_LINES[loc];
            const line = pool[res.lineIndex % pool.length];
            res.lineIndex = (res.lineIndex + 1) % pool.length;
            res.actor.dialogueCloud.showTemporaryLine(line, 4.6);
            res.lineTimer = 6.2 + Math.random() * 2.4;
          }
        }
        res.actor.dialogueCloud.deferRandomLine(2.5, true);
        res.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }

      updateZzzSprites(zzzSprites, playerSleeping, elapsed, bedX, bedTopY, bedZ);
    },
  };
}

// ============================================================================
// 3/F — NORDIC CO-LIVING GAMING LOFT (北歐共享公寓 · 打機合租＋雙層碌架床＋復古街機)
// Layout: Exposed Pastel Brick Accent Wall + Glowing Neon "256 LOFT" Sign +
//         Back-Left RGB Co-Op Gaming Wall, Reversed Mustard Sofa & Beanbag +
//         Back-Right Scandinavian Double Bunk Bed with Fairy Lights & Polaroid Corkboard +
//         Front-Left Upright Bunny Mini Arcade (Interactive High-Score Fever!) +
//         Front-Right Spinning Front-Load Washing Machine, Mint SMEG Fridge & Snack Bar!
// ============================================================================

const FLOOR3_CANDIDATE_IDS = ['willow', 'peachy', 'poppy', 'heartie', 'barnaby', 'gege', 'bluebell'];

const FLOOR3_RESIDENT_LINES: Record<'zh-TW' | 'en', string[]> = {
  'zh-TW': [
    '3/F 北歐共享公寓最熱鬧啦！坐埋落張芥末黃梳化一齊雙打 Super Bunny！🎮🛋️',
    '喂邊個啲衫喺部滾筒洗衣機轉到依家仲未拎出嚟呀～哈哈！🧺🐰',
    '前面仲有部復古兔仔街機，快啲去破咗我個 256 Loft 最高分紀錄！🕹️🌟',
    '呢張北歐雙層碌架床掛滿小燈泡，合租半夜傾偈食薄餅真係最正！🍕✨',
  ],
  en: [
    '3/F Nordic co-living loft is the liveliest floor! Hop on the mustard sofa for co-op! 🎮🛋️',
    'Hey roommates, whose laundry is still spinning round and round in the washer?! 🧺🐰',
    'Try beating my high score on the glowing Bunny Mini Arcade by the front wall! 🕹️🌟',
    'Pine bunk bed with fairy lights plus late-night pizza—peak roommate life! 🍕✨',
  ],
};

export function buildApartment256Floor3Interior(): Apartment256ResidentialFloorInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 12.6;
  const roomD = 9.4;
  const roomH = 4.0;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  const birchFloorMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture('#eadcc3', '#d0be9e'),
    roughness: 0.62,
  });
  const brickWallMat = new THREE.MeshStandardMaterial({
    map: createLoftBrickWallTexture(),
    roughness: 0.86,
  });
  const nordicWhiteWallMat = new THREE.MeshStandardMaterial({ color: '#f5f7fb', roughness: 0.84 });
  const pineMat = new THREE.MeshStandardMaterial({ color: '#c8a374', roughness: 0.56 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#262b33', metalness: 0.55, roughness: 0.35 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#fcfbfa', roughness: 0.72 });
  const mustardSofaMat = createFabricMaterial({ color: '#e3b24b', roughness: 0.88, sheen: 0.22 });
  const coralMat = createFabricMaterial({ color: '#e88276', roughness: 0.85 });
  const mintMat = createFabricMaterial({ color: '#8ccdb9', roughness: 0.86 });

  const bedBlanketStyle: SleepBlanketStyle = {
    baseColor: '#e58376',
    accentColor: '#fff8ee',
    pattern: 'polka',
    cuffColor: '#fffaf2',
  };
  const bedDuvetMat = createFabricMaterial({
    map: getBedDuvetTexture(bedBlanketStyle),
    roughness: 0.86,
    sheen: 0.28,
  });

  // Floor & Ceiling with playful Nordic triangular pennant bunting!
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), birchFloorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.2, 0.16, roomD + 0.2),
    nordicWhiteWallMat
  );
  ceiling.position.y = roomH + 0.08;
  ceilingGroup.add(ceiling);

  const buntingColors = ['#e88276', '#8ccdb9', '#efc15c', '#82b0e0', '#f5b3c4'];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const fx = THREE.MathUtils.lerp(-4.8, 4.6, t);
    const fz = THREE.MathUtils.lerp(-0.8, 0.6, t);
    const sag = Math.sin(t * Math.PI) * 0.42;
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.28, 3),
      new THREE.MeshStandardMaterial({ color: buntingColors[i % buntingColors.length], roughness: 0.7 })
    );
    flag.rotation.x = Math.PI;
    flag.position.set(fx, roomH - 0.36 - sag, fz);
    ceilingGroup.add(flag);
  }

  // Walls (exposed pastel loft brick on back wall + bright white side walls!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), brickWallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWallGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), nordicWhiteWallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), nordicWhiteWallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWallGroup.add(rightWall);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), nordicWhiteWallMat);
  frontWall.position.set(0, roomH / 2, roomD / 2);
  frontWallGroup.add(frontWall);

  // Coral-accent Elevator Bay
  const elevatorSpot = buildResidentialElevatorBay(leftWallGroup, roomW, '3', 0.9, '#e88276');

  // Glowing Neon "256 LOFT ♥" Sign on the exposed brick wall!
  const neonCanvas = document.createElement('canvas');
  neonCanvas.width = 512;
  neonCanvas.height = 144;
  const nCtx = neonCanvas.getContext('2d')!;
  nCtx.fillStyle = 'rgba(26, 20, 34, 0.85)';
  nCtx.fillRect(0, 0, 512, 144);
  nCtx.strokeStyle = '#ff7eb6';
  nCtx.lineWidth = 8;
  nCtx.strokeRect(8, 8, 496, 128);
  nCtx.fillStyle = '#7cf7ff';
  nCtx.font = 'bold 54px "Helvetica Neue", Arial, sans-serif';
  nCtx.textAlign = 'center';
  nCtx.textBaseline = 'middle';
  nCtx.fillText('256 CO-LIVING LOFT ♥', 256, 74);
  const neonTex = new THREE.CanvasTexture(neonCanvas);
  neonTex.colorSpace = THREE.SRGBColorSpace;
  const neonSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.72, 0.08),
    new THREE.MeshStandardMaterial({
      map: neonTex,
      emissiveMap: neonTex,
      emissive: new THREE.Color('#ff9ce6'),
      emissiveIntensity: 0.95,
      roughness: 0.22,
    })
  );
  neonSign.position.set(-2.05, 3.05, -roomD / 2 + 0.16);
  backWallGroup.add(neonSign);

  // Split AC (24°C) on right wall
  const acUnit = createWallAcUnit('24°C');
  acUnit.rotation.y = -Math.PI / 2;
  acUnit.position.set(roomW / 2 - 0.24, 3.35, 0.65);
  rightWallGroup.add(acUnit);

  // =========================================================================
  // ZONE 1: BACK-LEFT RGB CO-OP GAMING ARENA (Reversed Layout Facing Back Wall!)
  // =========================================================================
  const gameX = -2.05;
  const geoRug = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 3.4),
    new THREE.MeshStandardMaterial({ map: createNordicGeoRugTexture(), roughness: 0.92 })
  );
  geoRug.rotation.x = -Math.PI / 2;
  geoRug.position.set(gameX, 0.014, -2.05);
  root.add(geoRug);

  // Low RGB Media Unit & Gaming TV mounted against back brick wall (facing +Z!)
  const mediaZ = -4.15;
  const mediaCabinet = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.52, 0.58), pineMat);
  mediaCabinet.position.set(gameX, 0.26, mediaZ);
  mediaCabinet.castShadow = true;
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.34), whiteMat);
  consoleBox.position.set(gameX - 0.68, 0.58, mediaZ);
  const rgbStripMat = new THREE.MeshStandardMaterial({
    color: '#78f5ff',
    emissive: '#5ce8ff',
    emissiveIntensity: 1.4,
  });
  const rgbStrip = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.04, 0.04), rgbStripMat);
  rgbStrip.position.set(gameX, 0.54, mediaZ + 0.29);
  const tvBezel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.24, 0.08), darkMetalMat);
  tvBezel.position.set(gameX, 1.54, -roomD / 2 + 0.18);
  const tvTex = createTvScreenTexture('nordic');
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.08, 1.14),
    new THREE.MeshStandardMaterial({
      map: tvTex,
      emissiveMap: tvTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.68,
      roughness: 0.16,
    })
  );
  tvScreen.position.set(gameX, 1.54, -roomD / 2 + 0.23);
  root.add(mediaCabinet, consoleBox, rgbStrip);
  backWallGroup.add(tvBezel, tvScreen);

  // Mustard-Yellow Modular Sofa facing -Z toward the Gaming TV!
  const sofaZ = -0.8;
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(gameX, 0, sofaZ);
  sofaGroup.rotation.y = Math.PI; // Faces -Z!
  root.add(sofaGroup);
  const mBase = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.34, 1.02), mustardSofaMat);
  mBase.position.y = 0.2;
  mBase.castShadow = true;
  const mCushion = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.16, 0.86), mustardSofaMat);
  mCushion.position.set(0, 0.42, 0.04); // top = 0.50!
  const mBack = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.68, 0.24), mustardSofaMat);
  mBack.position.set(0, 0.72, -0.39);
  for (const ax of [-1.46, 1.46]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.54, 1.02), mustardSofaMat);
    arm.position.set(ax, 0.43, 0);
    sofaGroup.add(arm);
  }
  const pMint = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.16), mintMat);
  pMint.position.set(-1.05, 0.64, -0.18);
  const pCoral = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.16), coralMat);
  pCoral.position.set(1.05, 0.64, -0.18);
  sofaGroup.add(mBase, mCushion, mBack, pMint, pCoral);

  // Plush Mint Beanbag Chair beside the gaming sofa!
  const beanbag = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 12), mintMat);
  beanbag.scale.set(1.1, 0.72, 1.1);
  beanbag.position.set(0.32, 0.32, -1.75);
  beanbag.castShadow = true;
  root.add(beanbag);

  // Plywood Coffee Table with Open Pizza Box, Soda Cans & Game Controllers!
  const ctZ = -2.42;
  const ct = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.07, 0.76), pineMat);
  ct.position.set(gameX, 0.38, ctZ);
  ct.castShadow = true;
  for (const lx of [-0.62, 0.62]) {
    for (const lz of [-0.28, 0.28]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.36, 8), darkMetalMat);
      leg.position.set(gameX + lx, 0.18, ctZ + lz);
      root.add(leg);
    }
  }
  // Open pizza box!
  const pizzaBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.04, 0.46),
    new THREE.MeshStandardMaterial({ color: '#e6caa2', roughness: 0.78 })
  );
  pizzaBox.position.set(gameX - 0.25, 0.435, ctZ);
  const pizzaCrust = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.02, 16),
    new THREE.MeshStandardMaterial({ color: '#f2b84b', roughness: 0.6 })
  );
  pizzaCrust.position.set(gameX - 0.25, 0.46, ctZ);
  // Two game controllers + pastel soda cans
  for (const gx of [0.22, 0.48]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.1), darkMetalMat);
    pad.position.set(gameX + gx, 0.435, ctZ + 0.14);
    root.add(pad);
  }
  const sodaCan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.11, 10),
    new THREE.MeshStandardMaterial({ color: '#e85d5d', roughness: 0.3, metalness: 0.4 })
  );
  sodaCan.position.set(gameX + 0.44, 0.47, ctZ - 0.18);
  root.add(ct, pizzaBox, pizzaCrust, sodaCan);

  // =========================================================================
  // ZONE 2: BACK-RIGHT SCANDINAVIAN DOUBLE BUNK BED (雙層碌架床) + POLAROID BOARD
  // =========================================================================
  const bedX = 4.05;
  const bedZ = -2.35;
  const bedW = 2.25;
  const bedL = 2.55;
  const bedTopY = 0.52;
  const duvetTopY = bedTopY + 0.11;
  const bedHeadZ = bedZ - bedL / 2 + 0.56;

  const bunkGroup = new THREE.Group();
  bunkGroup.position.set(bedX, 0, bedZ);
  root.add(bunkGroup);

  // Four tall Scandinavian pine bunk posts
  for (const px of [-bedW / 2 - 0.06, bedW / 2 + 0.06]) {
    for (const pz of [-bedL / 2 - 0.06, bedL / 2 + 0.06]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.48, 0.1), pineMat);
      post.position.set(px, 1.24, pz);
      post.castShadow = true;
      bunkGroup.add(post);
    }
  }
  // Lower bunk (where player sleeps!)
  const lowFrame = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.12, 0.28, bedL + 0.12), pineMat);
  lowFrame.position.y = 0.18;
  const lowMattress = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.22, bedL), whiteMat);
  lowMattress.position.y = 0.41;
  const lowDuvet = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.04, 0.13, bedL * 0.72), bedDuvetMat);
  lowDuvet.position.set(0, bedTopY + 0.045, bedL * 0.14);
  for (const px of [-0.52, 0.52]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.44), whiteMat);
    pil.position.set(px, bedTopY + 0.06, -bedL / 2 + 0.42);
    bunkGroup.add(pil);
  }
  // Upper bunk platform + guard rails + decorative mint duvet & pillows!
  const upY = 1.66;
  const upFrame = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.12, 0.14, bedL + 0.12), pineMat);
  upFrame.position.y = upY;
  const upMattress = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.18, bedL), whiteMat);
  upMattress.position.y = upY + 0.15;
  const upDuvet = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.02, 0.1, bedL * 0.68), mintMat);
  upDuvet.position.set(0, upY + 0.26, bedL * 0.14);
  const upRailLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, bedL - 0.5), pineMat);
  upRailLeft.position.set(-bedW / 2 - 0.04, upY + 0.36, -0.22);
  const upRailFront = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.12, 0.34, 0.06), pineMat);
  upRailFront.position.set(0, upY + 0.36, bedL / 2 + 0.04);
  // Climbable wooden bunk ladder on the left-front side!
  for (const lz of [0.58, 1.06]) {
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 0.06), pineMat);
    stile.position.set(-bedW / 2 - 0.14, 1.02, lz);
    bunkGroup.add(stile);
  }
  for (let r = 0; r < 5; r++) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.48), pineMat);
    rung.position.set(-bedW / 2 - 0.14, 0.35 + r * 0.38, 0.82);
    bunkGroup.add(rung);
  }
  // Twinkling warm fairy lights along the upper bunk rail!
  const fairyBulbs: Array<{ mat: THREE.MeshStandardMaterial; phase: number }> = [];
  for (let i = 0; i < 6; i++) {
    const bMat = new THREE.MeshStandardMaterial({
      color: '#fff6d4',
      emissive: '#ffd56b',
      emissiveIntensity: 1.1,
    });
    fairyBulbs.push({ mat: bMat, phase: i * 1.05 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), bMat);
    bulb.position.set(-bedW / 2 - 0.06, upY + 0.14, -1.0 + i * 0.4);
    bunkGroup.add(bulb);
  }
  bunkGroup.add(lowFrame, lowMattress, lowDuvet, upFrame, upMattress, upDuvet, upRailLeft, upRailFront);

  // Roommate Polaroid Photo Corkboard on the right wall!
  const corkBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.15, 1.65),
    new THREE.MeshStandardMaterial({ color: '#c49662', roughness: 0.9 })
  );
  corkBoard.position.set(roomW / 2 - 0.15, 1.95, 0.45);
  rightWallGroup.add(corkBoard);
  const pinColors = ['#ff8fa3', '#7dd8c2', '#ffd166', '#8ab8f0', '#f4a261'];
  for (let i = 0; i < 5; i++) {
    const polaroid = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.24), whiteMat);
    polaroid.position.set(
      roomW / 2 - 0.19,
      1.72 + (i % 2) * 0.42,
      -0.08 + i * 0.28
    );
    const pic = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.18, 0.18),
      new THREE.MeshStandardMaterial({ color: pinColors[i], roughness: 0.6 })
    );
    pic.position.set(roomW / 2 - 0.2, polaroid.position.y + 0.02, polaroid.position.z);
    rightWallGroup.add(polaroid, pic);
  }

  // =========================================================================
  // ZONE 3: FRONT-RIGHT SPINNING LAUNDRY WASHER, MINT SMEG FRIDGE & SNACK BAR
  // =========================================================================
  const kitX = 3.15;
  const kitZ = 2.75;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.88, 0.78), pineMat);
  counter.position.set(kitX, 0.44, kitZ);
  counter.castShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.06, 0.84), whiteMat);
  counterTop.position.set(kitX, 0.91, kitZ);
  // Coral toaster + cereal boxes on snack bar
  const toaster = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.18), coralMat);
  toaster.position.set(kitX - 0.68, 1.04, kitZ);
  const cereal = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.34, 0.1),
    new THREE.MeshStandardMaterial({ color: '#f2c14e', roughness: 0.65 })
  );
  cereal.position.set(kitX + 0.62, 1.11, kitZ);
  root.add(counter, counterTop, toaster, cereal);

  // Retro Mint SMEG-style Fridge
  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 1.94, 0.82),
    new THREE.MeshStandardMaterial({ color: '#a8dec8', roughness: 0.28, metalness: 0.18 })
  );
  fridge.position.set(kitX + 1.92, 0.97, kitZ);
  fridge.castShadow = true;
  const fridgeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), whiteMat);
  fridgeHandle.position.set(kitX + 1.56, 1.54, kitZ - 0.43);
  root.add(fridge, fridgeHandle);

  // Animated Spinning Front-Load Washing Machine!
  const washerX = kitX - 1.88;
  const washer = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.92, 0.74), whiteMat);
  washer.position.set(washerX, 0.46, kitZ);
  washer.castShadow = true;
  const drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.032, 8, 20), darkMetalMat);
  drumRing.position.set(washerX, 0.44, kitZ - 0.38);
  const drumSpinGroup = new THREE.Group();
  drumSpinGroup.position.set(washerX, 0.44, kitZ - 0.36);
  const drumGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.03, 18),
    new THREE.MeshStandardMaterial({ color: '#9cd2f0', transparent: true, opacity: 0.55, roughness: 0.15 })
  );
  drumGlass.rotation.x = Math.PI / 2;
  drumSpinGroup.add(drumGlass);
  // Colorful tumbling laundry blobs spinning inside!
  const laundryColors = ['#ff8ca3', '#ffd466', '#7ac7f0'];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const sock = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 8),
      new THREE.MeshStandardMaterial({ color: laundryColors[i], roughness: 0.8 })
    );
    sock.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, -0.02);
    drumSpinGroup.add(sock);
  }
  root.add(washer, drumRing, drumSpinGroup);

  // Bright Coral Bar Stool at the snack bar (for Resident #2!)
  const barStool = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.48, 14), coralMat);
  barStool.position.set(kitX + 0.1, 0.24, kitZ - 0.92);
  barStool.castShadow = true;
  root.add(barStool);

  // =========================================================================
  // ZONE 4: FRONT-LEFT GLOWING RETRO BUNNY MINI ARCADE (Interactive High-Score!)
  // =========================================================================
  const arcX = -2.85;
  const arcZ = 3.65;
  const arcadeBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 1.88, 0.82),
    new THREE.MeshStandardMaterial({ color: '#3b8d99', roughness: 0.42 })
  );
  arcadeBody.position.set(arcX, 0.94, arcZ);
  arcadeBody.castShadow = true;
  const arcadeMarqueeMat = new THREE.MeshStandardMaterial({
    color: '#ffe578',
    emissive: '#ffbb3b',
    emissiveIntensity: 1.2,
  });
  const arcadeMarquee = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.26, 0.12), arcadeMarqueeMat);
  arcadeMarquee.position.set(arcX, 1.76, arcZ - 0.39);
  const arcadeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.62),
    new THREE.MeshStandardMaterial({
      map: tvTex,
      emissiveMap: tvTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.82,
    })
  );
  arcadeScreen.rotation.y = Math.PI;
  arcadeScreen.position.set(arcX, 1.24, arcZ - 0.42);
  const controlDeck = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 0.36), mustardSofaMat);
  controlDeck.position.set(arcX, 0.86, arcZ - 0.48);
  const joystick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 8), darkMetalMat);
  joystick.position.set(arcX + 0.24, 0.96, arcZ - 0.5);
  const joyBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#ff5268', roughness: 0.25 })
  );
  joyBall.position.set(arcX + 0.24, 1.03, arcZ - 0.5);
  root.add(arcadeBody, arcadeMarquee, arcadeScreen, controlDeck, joystick, joyBall);

  // Celebratory Arcade High-Score Pixel Stars!
  const arcadeStars: Array<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number }> = [];
  const starColors = ['#ff6b9d', '#7cf7ff', '#ffe566', '#9cf285'];
  for (let i = 0; i < 10; i++) {
    const st = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.075, 0),
      new THREE.MeshBasicMaterial({ color: starColors[i % starColors.length] })
    );
    st.visible = false;
    root.add(st);
    arcadeStars.push({ mesh: st, vx: 0, vy: 0, vz: 0, life: 0 });
  }
  let arcadeFeverTimer = 0;

  // Floating Zzz sprites
  const zzzSprites = [createZzzSprite(), createZzzSprite(), createZzzSprite()];
  zzzSprites.forEach((s) => root.add(s));

  // Bright playful Nordic lighting
  root.add(new THREE.HemisphereLight('#ffffff', '#d9c5b4', 1.22));
  addIndoorShadowSpotLight(root, '#fff5e2', 2.4, 16, 1.35, [0.3, 3.7, -0.3], [0.3, 0.3, -0.3]);

  // Borrowed live roommates: Slot 0 on Mustard Sofa (chat buddy!), Slot 1 on Coral Bar Stool!
  const borrowed: BorrowedResident[] = [];
  const activeResidents: ActiveResidentSeat[] = [];
  const residentSlots = [
    { x: gameX - 0.88, y: 0.5, z: sofaZ - 0.04, yaw: Math.PI - 0.18, isSofaBuddy: true },
    { x: kitX + 0.1, y: 0.48, z: kitZ - 0.92, yaw: 0, isSofaBuddy: false },
  ];

  const colliders: CircleCollider[] = [
    { x: gameX - 0.9, z: sofaZ, radius: 0.82 },
    { x: gameX + 0.9, z: sofaZ, radius: 0.82 },
    { x: gameX, z: ctZ, radius: 0.68 },
    { x: gameX - 0.7, z: mediaZ, radius: 0.6 },
    { x: gameX + 0.7, z: mediaZ, radius: 0.6 },
    { x: 0.32, z: -1.75, radius: 0.56 },
    { x: bedX, z: bedZ, radius: 1.5 },
    { x: kitX - 0.65, z: kitZ, radius: 0.72 },
    { x: kitX + 0.65, z: kitZ, radius: 0.72 },
    { x: kitX + 1.92, z: kitZ, radius: 0.66 },
    { x: washerX, z: kitZ, radius: 0.6 },
    { x: arcX, z: arcZ, radius: 0.76 },
  ];

  return {
    floorId: 'floor3',
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.9),
    elevatorSpot,
    sofaSpot: new THREE.Vector3(gameX + 0.1, 0, sofaZ + 1.15),
    sofaSeatSurface: new THREE.Vector3(gameX + 0.1, 0.5, sofaZ - 0.04),
    sofaSeatYaw: Math.PI,
    bedSpot: new THREE.Vector3(bedX - 0.1, 0, bedZ + bedL / 2 + 0.72),
    bedBlanketStyle,
    getBedSleepPos(scale = 1, out = new THREE.Vector3()) {
      return out.set(bedX, duvetTopY + 0.27 * scale, bedHeadZ + 1.66 * scale);
    },
    featureSpot: new THREE.Vector3(arcX, 0, arcZ - 1.35),
    getFeaturePrompt() {
      return getLocale() === 'zh-TW'
        ? '按 E 玩復古兔仔街機衝高分 🕹️🌟'
        : 'Press E — Play Retro Bunny Mini Arcade 🕹️🌟';
    },
    triggerFeature() {
      arcadeFeverTimer = 4.6;
      for (let i = 0; i < arcadeStars.length; i++) {
        const s = arcadeStars[i];
        const a = (i / arcadeStars.length) * Math.PI * 2;
        s.mesh.visible = true;
        s.mesh.position.set(arcX, 1.75, arcZ - 0.35);
        s.vx = Math.cos(a) * (0.65 + Math.random() * 0.6);
        s.vy = 1.45 + Math.random() * 0.95;
        s.vz = Math.sin(a) * (0.65 + Math.random() * 0.6);
        s.life = 1.35;
      }
      const score = 25600 + Math.floor(Math.random() * 7200);
      return getLocale() === 'zh-TW'
        ? `HIGH SCORE ${score}！！我打破咗 3/F 復古街機紀錄啦～ 🕹️🏆✨`
        : `NEW HIGH SCORE ${score}!! Just smashed the 3/F Loft Arcade record~ 🕹️🏆✨`;
    },
    getSofaResident() {
      return activeResidents.find((r) => r.isSofaBuddy)?.actor ?? null;
    },
    roomHalfW: roomW / 2 - 0.68,
    roomHalfD: roomD / 2 - 0.68,
    colliders,
    onEnter(excludeRabbitId: string, rabbits: readonly RabbitActor[]) {
      borrowed.length = 0;
      activeResidents.length = 0;
      const pool = FLOOR3_CANDIDATE_IDS.map((id) =>
        rabbits.find((r) => r.doll.config.id === id)
      ).filter((r): r is RabbitActor => Boolean(r && isBorrowableResident(r, excludeRabbitId)));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      pool.slice(0, residentSlots.length).forEach((actor, idx) => {
        const slot = residentSlots[idx];
        borrowed.push({
          actor,
          pos: actor.doll.root.position.clone(),
          rot: actor.doll.root.rotation.clone(),
          visible: actor.doll.root.visible,
        });
        actor.doll.setSelected(false);
        actor.doll.root.visible = true;
        actor.doll.root.position.set(slot.x, slot.y - actor.doll.getSeatedRootOffset(), slot.z);
        actor.doll.root.rotation.set(0, slot.yaw, 0);
        activeResidents.push({
          actor,
          lineTimer: 1.4 + idx * 3.1,
          lineIndex: (idx * 2 + Math.floor(Math.random() * 4)) % FLOOR3_RESIDENT_LINES['zh-TW'].length,
          isSofaBuddy: slot.isSofaBuddy,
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
      return activeResidents.map((res) => ({
        id: res.actor.doll.config.id,
        name: res.actor.doll.config.name,
        furColor: res.actor.doll.config.furColor,
        shirtColor: res.actor.doll.config.shirtColor,
        visible: true,
        cloud: res.actor.dialogueCloud,
      }));
    },
    update(
      dt: number,
      elapsed: number,
      playerSleeping: boolean,
      cameraPos?: THREE.Vector3,
      isInSeatedChat?: (actor: RabbitActor) => boolean
    ) {
      updateRoomWallCutaway(cameraPos, roomW, roomD, roomH, {
        left: leftWallGroup,
        right: rightWallGroup,
        back: backWallGroup,
        front: frontWallGroup,
        ceiling: ceilingGroup,
      });

      // Spin the front-load washing machine drum continuously!
      drumSpinGroup.rotation.z -= dt * 4.2;

      // Cycle RGB gaming LED strip & bunk bed fairy lights!
      const hue = (elapsed * 0.14) % 1;
      rgbStripMat.emissive.setHSL(hue, 0.9, 0.58);
      for (const fb of fairyBulbs) {
        fb.mat.emissiveIntensity = 0.85 + Math.sin(elapsed * 3.2 + fb.phase) * 0.42;
      }

      // Arcade High-Score Fever marquee flash & pixel star burst!
      if (arcadeFeverTimer > 0) {
        arcadeFeverTimer = Math.max(0, arcadeFeverTimer - dt);
        arcadeMarqueeMat.emissive.setHSL((elapsed * 1.6) % 1, 0.95, 0.58);
        arcadeMarqueeMat.emissiveIntensity = 1.9;
      } else {
        arcadeMarqueeMat.emissive.set('#ffbb3b');
        arcadeMarqueeMat.emissiveIntensity = 1.15 + Math.sin(elapsed * 3.5) * 0.15;
      }
      for (const s of arcadeStars) {
        if (s.life <= 0) continue;
        s.life -= dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.vy -= 2.1 * dt;
        s.mesh.rotation.x += dt * 5;
        s.mesh.rotation.y += dt * 6;
        s.mesh.scale.setScalar(Math.max(0.01, s.life * 0.85));
        if (s.life <= 0) s.mesh.visible = false;
      }

      const loc = getLocale();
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
        const chatting = isInSeatedChat ? isInSeatedChat(res.actor) : false;
        if (!chatting) {
          res.lineTimer -= dt;
          if (res.lineTimer <= 0) {
            const pool = FLOOR3_RESIDENT_LINES[loc];
            const line = pool[res.lineIndex % pool.length];
            res.lineIndex = (res.lineIndex + 1) % pool.length;
            res.actor.dialogueCloud.showTemporaryLine(line, 4.6);
            res.lineTimer = 6.2 + Math.random() * 2.4;
          }
        }
        res.actor.dialogueCloud.deferRandomLine(2.5, true);
        res.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }

      updateZzzSprites(zzzSprites, playerSleeping, elapsed, bedX, bedTopY, bedZ);
    },
  };
}
