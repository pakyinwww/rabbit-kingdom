import * as THREE from 'three';
import { addIndoorShadowSpotLight, createFabricMaterial } from '../config/performance';
import { DialogueCloud } from '../entities/DialogueCloud';
import { FounderLeungDoll } from '../entities/FounderLeungDoll';
import { FounderWangDoll } from '../entities/FounderWangDoll';
import { RabbitDoll } from '../entities/RabbitDoll';
import type { RabbitActor } from '../entities/rabbitFamily';
import {
  CANOLA_OIL_KING_CONFIG,
  PEANUT_OIL_KING_CONFIG,
  type LobbyDialogueCloudEntry,
} from './Apartment256LobbyInterior';
import { getLocale } from '../i18n/translations';
import type { CircleCollider } from './CottageVillage';

export type Apartment256FloorId =
  | 'lobby256'
  | 'floor11'
  | 'floor10'
  | 'floor9'
  | 'floor8'
  | 'floor7'
  | 'floor6'
  | 'floor5'
  | 'floor4'
  | 'floor3';

export {
  buildApartment256Floor5Interior,
  buildApartment256Floor4Interior,
  buildApartment256Floor3Interior,
  type Apartment256ResidentialFloorId,
  type Apartment256ResidentialFloorInterior,
} from './Apartment256ResidentialFloors';

export interface Apartment256Floor11Interior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  elevatorSpot: THREE.Vector3;
  deskSpot: THREE.Vector3;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  isDeskRaised: () => boolean;
  toggleDeskHeight: () => boolean;
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

export interface Apartment256Floor10Interior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  elevatorSpot: THREE.Vector3;
  dineSpot: THREE.Vector3;
  dineSeatSurface: THREE.Vector3;
  dineSeatYaw: number;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  onEnter: (excludeRabbitId: string, rabbits: readonly RabbitActor[]) => void;
  onLeave: () => void;
  getDialogueClouds: () => LobbyDialogueCloudEntry[];
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

export interface Apartment256Floor9Interior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  elevatorSpot: THREE.Vector3;
  dineSpot: THREE.Vector3;
  dineSeatSurface: THREE.Vector3;
  dineSeatYaw: number;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  onEnter: () => void;
  getDialogueClouds: () => LobbyDialogueCloudEntry[];
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

export interface Apartment256Floor8Interior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  elevatorSpot: THREE.Vector3;
  dineSpot: THREE.Vector3;
  dineSeatSurface: THREE.Vector3;
  dineSeatYaw: number;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  onEnter: (excludeRabbitId: string, rabbits: readonly RabbitActor[]) => void;
  onLeave: () => void;
  getDialogueClouds: () => LobbyDialogueCloudEntry[];
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

export interface Apartment256Floor7Interior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  elevatorSpot: THREE.Vector3;
  dineSpot: THREE.Vector3;
  dineSeatSurface: THREE.Vector3;
  dineSeatYaw: number;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  onEnter: (excludeRabbitId: string, rabbits: readonly RabbitActor[]) => void;
  onLeave: () => void;
  getDialogueClouds: () => LobbyDialogueCloudEntry[];
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

export interface Apartment256Floor6Interior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  elevatorSpot: THREE.Vector3;
  dineSpot: THREE.Vector3;
  dineSeatSurface: THREE.Vector3;
  dineSeatYaw: number;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  onEnter: (excludeRabbitId: string, rabbits: readonly RabbitActor[]) => void;
  onLeave: () => void;
  getDialogueClouds: () => LobbyDialogueCloudEntry[];
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

interface BorrowedFloorActor {
  actor: RabbitActor;
  pos: THREE.Vector3;
  rot: THREE.Euler;
  visible: boolean;
}

function isActorBorrowableForFloor(actor: RabbitActor, excludeRabbitId: string): boolean {
  return (
    actor.doll.config.id !== excludeRabbitId &&
    !actor.isNpcDriving &&
    !actor.isNpcBiking &&
    !actor.isOnBus &&
    !actor.isOnOutdoorRide
  );
}

/** Shared helper to build the 256 Residence brushed-bronze elevator door bay on the left wall. */
function buildElevatorDoorBay(
  parent: THREE.Group,
  roomW: number,
  floorLabel: string,
  zPos = 0.6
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

  // Illuminated floor indicator ("11", "10", "9")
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

  // Call button panel beside the door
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
    ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, r * rowH, size, rowH);
    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 2;
    ctx.strokeRect(0, r * rowH, size, rowH);
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 4; g++) {
      const y = r * rowH + 8 + g * 14;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + Math.sin(r + g) * 3);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

// ============================================================================
// 11/F — MODERN ROOM WITH HEIGHT-ADJUSTABLE DESK & DUAL MONITORS
// ============================================================================
function createMonitorScreenTexture(variant: 'left' | 'right'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'left') {
    // Sleek dark IDE / Rabbit Kingdom dashboard
    ctx.fillStyle = '#141926';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#1e2638';
    ctx.fillRect(0, 0, 512, 34);
    for (const [i, col] of ['#ff5f56', '#ffbd2e', '#27c93f'].entries()) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(22 + i * 20, 17, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8ec5ff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('256_RESIDENCE_11F.ts', 95, 22);
    const codeColors = ['#7dd3fc', '#c4b5fd', '#86efac', '#fcd34d', '#f9a8d4'];
    for (let line = 0; line < 11; line++) {
      const y = 60 + line * 22;
      const indent = (line % 3) * 18;
      ctx.fillStyle = codeColors[line % codeColors.length];
      ctx.fillRect(28 + indent, y, 75 + ((line * 37) % 120), 9);
      ctx.fillStyle = 'rgba(226,232,240,0.45)';
      ctx.fillRect(118 + indent + ((line * 29) % 80), y, 90 + ((line * 19) % 110), 9);
    }
  } else {
    // Cozy pastel sky & analytics chart screen
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, '#1b2b44');
    grad.addColorStop(1, '#2d466b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 22px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('RABBIT KINGDOM · 11/F STUDIO', 34, 48);
    // Cute bar chart
    const bars = [120, 175, 145, 210, 190, 235, 165];
    bars.forEach((h, i) => {
      ctx.fillStyle = i % 2 === 0 ? '#60a5fa' : '#f472b6';
      ctx.fillRect(46 + i * 62, 275 - h * 0.85, 38, h * 0.85);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildApartment256Floor11Interior(): Apartment256Floor11Interior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 10.4;
  const roomD = 8.6;
  const roomH = 3.8;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  const floorMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture('#c9a882', '#a8845c'),
    roughness: 0.62,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.86 });
  const accentWallMat = new THREE.MeshStandardMaterial({ color: '#dce4ec', roughness: 0.84 });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#262930',
    metalness: 0.62,
    roughness: 0.32,
  });
  const deskWoodMat = new THREE.MeshStandardMaterial({
    color: '#d8b48a',
    roughness: 0.45,
  });

  // Floor & Ceiling
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.2, 0.16, roomD + 0.2),
    new THREE.MeshStandardMaterial({ color: '#fbfaf7', roughness: 0.9 })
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

  // Large panoramic window on the back wall
  const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.2, 0.12), darkMetalMat);
  windowFrame.position.set(0.7, 2.05, -roomD / 2 + 0.14);
  const windowSky = new THREE.Mesh(
    new THREE.PlaneGeometry(4.56, 1.98),
    new THREE.MeshBasicMaterial({ color: '#b7dcff' })
  );
  windowSky.position.set(0.7, 2.05, -roomD / 2 + 0.21);
  backWallGroup.add(windowFrame, windowSky);

  // Elevator bay on the left wall
  const elevatorSpot = buildElevatorDoorBay(leftWallGroup, roomW, '11', 0.6);

  // Cozy area rug under the standing desk
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.03, 3.2),
    createFabricMaterial({ color: '#e5dfd4', roughness: 0.94 })
  );
  rug.position.set(0.9, 0.015, -0.4);
  rug.receiveShadow = true;
  root.add(rug);

  // =========================================================================
  // HEIGHT-ADJUSTABLE STANDING DESK WITH TWO MONITORS ON TOP!
  // =========================================================================
  const deskX = 0.9;
  const deskZ = -1.15;
  const deskBaseGroup = new THREE.Group();
  deskBaseGroup.position.set(deskX, 0, deskZ);
  root.add(deskBaseGroup);

  // Static lower feet & outer leg sleeves
  for (const lx of [-1.08, 1.08]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.88), darkMetalMat);
    foot.position.set(lx, 0.025, 0);
    foot.castShadow = true;
    const outerLeg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.11), darkMetalMat);
    outerLeg.position.set(lx, 0.38, 0);
    outerLeg.castShadow = true;
    deskBaseGroup.add(foot, outerLeg);
  }
  // Crossbar between lower legs
  const lowerBar = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.07, 0.07), darkMetalMat);
  lowerBar.position.set(0, 0.56, -0.1);
  deskBaseGroup.add(lowerBar);

  // Moving upper assembly (telescoping inner legs + tabletop + controller + 2 monitors + peripherals)
  const DESK_LOW_Y = 0.82;
  const DESK_HIGH_Y = 1.38;
  let deskRaised = false;
  let currentDeskY = DESK_LOW_Y;

  const deskLiftGroup = new THREE.Group();
  deskLiftGroup.position.set(0, currentDeskY, 0);
  deskBaseGroup.add(deskLiftGroup);

  // Inner telescoping steel columns hanging down into the outer sleeves
  for (const lx of [-1.08, 1.08]) {
    const innerLeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.082, 0.76, 0.082),
      new THREE.MeshStandardMaterial({ color: '#58606d', metalness: 0.7, roughness: 0.25 })
    );
    innerLeg.position.set(lx, -0.38, 0);
    deskLiftGroup.add(innerLeg);
  }

  // Wide oak tabletop
  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.07, 1.15), deskWoodMat);
  tabletop.position.set(0, 0.035, 0);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  deskLiftGroup.add(tabletop);

  // Electric height controller keypad on right front edge (with glowing green LED)
  const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.12), darkMetalMat);
  keypad.position.set(1.06, -0.01, 0.58);
  const keypadLedMat = new THREE.MeshStandardMaterial({
    color: '#6effa8',
    emissive: '#34e87e',
    emissiveIntensity: 1.2,
  });
  const keypadLed = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.02), keypadLedMat);
  keypadLed.position.set(1.06, -0.008, 0.642);
  deskLiftGroup.add(keypad, keypadLed);

  // TWO WIDESCREEN MONITORS ON THE TABLE!
  const addMonitor = (xOffset: number, rotY: number, variant: 'left' | 'right'): void => {
    const monGroup = new THREE.Group();
    monGroup.position.set(xOffset, 0.07, -0.26);
    monGroup.rotation.y = rotY;

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.22), darkMetalMat);
    base.position.y = 0.012;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), darkMetalMat);
    stand.position.set(0, 0.18, -0.05);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.62, 0.045), darkMetalMat);
    bezel.position.set(0, 0.48, 0);
    bezel.castShadow = true;

    const screenTex = createMonitorScreenTexture(variant);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.55),
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissive: new THREE.Color('#ffffff'),
        emissiveMap: screenTex,
        emissiveIntensity: 0.42,
        roughness: 0.2,
      })
    );
    screen.position.set(0, 0.48, 0.025);
    monGroup.add(base, stand, bezel, screen);
    deskLiftGroup.add(monGroup);
  };

  addMonitor(-0.56, 0.12, 'left');
  addMonitor(0.56, -0.12, 'right');

  // Desk mat, mechanical keyboard, mouse & ceramic mug on tabletop
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.01, 0.46),
    new THREE.MeshStandardMaterial({ color: '#2b313c', roughness: 0.9 })
  );
  deskMat.position.set(-0.05, 0.075, 0.22);
  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.024, 0.2),
    new THREE.MeshStandardMaterial({ color: '#eceff4', roughness: 0.5 })
  );
  keyboard.position.set(-0.14, 0.09, 0.22);
  const mouse = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.032, 0.045, 6, 10),
    new THREE.MeshStandardMaterial({ color: '#eceff4', roughness: 0.45 })
  );
  mouse.rotation.x = Math.PI / 2;
  mouse.position.set(0.34, 0.095, 0.24);
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.05, 0.12, 14),
    new THREE.MeshStandardMaterial({ color: '#f5b878', roughness: 0.4 })
  );
  mug.position.set(0.95, 0.13, 0.26);
  deskLiftGroup.add(deskMat, keyboard, mouse, mug);

  // Decorative potted plant & wooden bookshelf on right wall
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.36, 16),
    new THREE.MeshStandardMaterial({ color: '#d9c9b4', roughness: 0.72 })
  );
  pot.position.set(4.1, 0.18, -3.1);
  root.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({ color: '#3b7349', roughness: 0.7 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat);
    leaf.scale.set(0.65, 1.4, 0.22);
    leaf.position.set(4.1 + Math.cos(a) * 0.22, 0.62 + (i % 2) * 0.15, -3.1 + Math.sin(a) * 0.22);
    leaf.rotation.z = Math.cos(a) * 0.45;
    root.add(leaf);
  }

  const shelf = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 2.2, 1.85),
    new THREE.MeshStandardMaterial({ color: '#9c7856', roughness: 0.65 })
  );
  shelf.position.set(roomW / 2 - 0.38, 1.1, 1.1);
  shelf.castShadow = true;
  rightWallGroup.add(shelf);

  // Lighting
  root.add(new THREE.HemisphereLight('#fffdf8', '#d5c7b4', 1.15));
  addIndoorShadowSpotLight(root, '#fff3dc', 2.4, 14, 1.25, [0.9, 3.5, -0.4], [0.9, 0.8, -1.15]);

  const colliders: CircleCollider[] = [
    { x: deskX - 0.8, z: deskZ, radius: 0.68 },
    { x: deskX, z: deskZ, radius: 0.72 },
    { x: deskX + 0.8, z: deskZ, radius: 0.68 },
    { x: 4.1, z: -3.1, radius: 0.42 },
    { x: roomW / 2 - 0.4, z: 1.1, radius: 0.65 },
  ];

  return {
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.6),
    elevatorSpot,
    deskSpot: new THREE.Vector3(deskX, 0, deskZ + 1.25),
    roomHalfW: roomW / 2 - 0.65,
    roomHalfD: roomD / 2 - 0.65,
    colliders,
    isDeskRaised() {
      return deskRaised;
    },
    toggleDeskHeight() {
      deskRaised = !deskRaised;
      return deskRaised;
    },
    update(dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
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

      // Smooth electric motor lift up/down!
      const targetY = deskRaised ? DESK_HIGH_Y : DESK_LOW_Y;
      const diff = targetY - currentDeskY;
      if (Math.abs(diff) > 0.002) {
        currentDeskY += Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.58);
        deskLiftGroup.position.y = currentDeskY;
        keypadLedMat.emissiveIntensity = 1.6 + Math.sin(elapsed * 18) * 0.45;
      } else {
        currentDeskY = targetY;
        deskLiftGroup.position.y = currentDeskY;
        keypadLedMat.emissiveIntensity = 1.0;
      }
    },
  };
}

// ============================================================================
// 10/F — JAPANESE RESTAURANT (日式餐廳 · 壽司 & 壽喜燒 + DINING RABBITS!)
// ============================================================================
interface Floor10Diner {
  actor: RabbitActor;
  dish: 'sushi' | 'sukiyaki';
  lineTimer: number;
  lineIndex: number;
}

const FLOOR10_CANDIDATE_IDS = [
  'barnaby',
  'clover',
  'maple',
  'plum',
  'willow',
  'peachy',
  'heartie',
  'velvet',
  'poppy',
  'noel',
];

const FLOOR10_SUSHI_LINES = {
  'zh-TW': [
    '呢件三文魚壽司入口即溶呀！🍣✨',
    '十樓日式餐廳啲壽司好新鮮呀～ 🍣💛',
    '再嚟多件玉子燒同甜蝦壽司！🍤😋',
    '沾少少芥末同豉油，正到暈呀～ 🍣🥢',
  ],
  en: [
    'This salmon sushi literally melts in my mouth! 🍣✨',
    '10/F Japanese restaurant has the freshest sushi~ 🍣💛',
    'One more tamago and sweet shrimp nigiri please! 🍤😋',
    'A tiny dab of wasabi and soy sauce—perfection! 🍣🥢',
  ],
};

const FLOOR10_SUKIYAKI_LINES = {
  'zh-TW': [
    '壽喜燒鍋滾起啦！好香甜呀～ 🍲✨',
    '肥牛片點埋蛋汁，十樓壽喜燒一流！🥢😋',
    '豆腐同金針菇吸晒壽喜燒汁好好味！🍲💛',
    '喺 256 十樓食熱辣辣壽喜燒最幸福啦～ 🔥🐰',
  ],
  en: [
    'The sukiyaki pot is bubbling—smells so sweet and savory! 🍲✨',
    'Tender sukiyaki beef dipped in egg—10/F is heavenly! 🥢😋',
    'The tofu and enoki soaked up all that sukiyaki broth! 🍲💛',
    'Hot sukiyaki on the 10th floor of 256 is pure bliss~ 🔥🐰',
  ],
};

function addSushiPlatter(parent: THREE.Group, x: number, y: number, z: number): void {
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.04, 0.34),
    new THREE.MeshStandardMaterial({ color: '#d7b282', roughness: 0.58 })
  );
  board.position.set(x, y + 0.02, z);
  board.castShadow = true;
  parent.add(board);

  const riceMat = new THREE.MeshStandardMaterial({ color: '#faf8f2', roughness: 0.78 });
  const toppings = ['#f27957', '#d13d42', '#f7cf60', '#f59272'];
  for (let i = 0; i < 4; i++) {
    const sx = x - 0.18 + i * 0.12;
    const rice = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 0.14), riceMat);
    rice.position.set(sx, y + 0.06, z - 0.03);
    const fish = new THREE.Mesh(
      new THREE.BoxGeometry(0.086, 0.024, 0.16),
      new THREE.MeshStandardMaterial({ color: toppings[i], roughness: 0.35 })
    );
    fish.position.set(sx, y + 0.09, z - 0.03);
    parent.add(rice, fish);
  }
  // Soy sauce dish
  const soyDish = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.045, 0.02, 12),
    new THREE.MeshStandardMaterial({ color: '#262322', roughness: 0.4 })
  );
  soyDish.position.set(x + 0.2, y + 0.05, z + 0.09);
  parent.add(soyDish);
}

function addSukiyakiPot(parent: THREE.Group, x: number, y: number, z: number): THREE.Group {
  const potGroup = new THREE.Group();
  potGroup.position.set(x, y, z);

  const ironMat = new THREE.MeshStandardMaterial({
    color: '#222226',
    metalness: 0.45,
    roughness: 0.55,
  });
  const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 18), ironMat);
  burner.position.y = 0.025;
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.13, 20), ironMat);
  pot.position.y = 0.11;
  pot.castShadow = true;
  const broth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.23, 0.02, 18),
    new THREE.MeshStandardMaterial({ color: '#6b3b1e', roughness: 0.25 })
  );
  broth.position.y = 0.165;
  potGroup.add(burner, pot, broth);

  // Sukiyaki ingredients (beef slices, tofu cubes, green onion)
  const beefMat = new THREE.MeshStandardMaterial({ color: '#9c4338', roughness: 0.6 });
  const tofuMat = new THREE.MeshStandardMaterial({ color: '#f7f0dc', roughness: 0.55 });
  const negiMat = new THREE.MeshStandardMaterial({ color: '#4f8f47', roughness: 0.65 });
  for (let i = 0; i < 3; i++) {
    const beef = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.08), beefMat);
    beef.position.set(-0.08 + i * 0.05, 0.185, -0.04 + (i % 2) * 0.07);
    beef.rotation.y = i * 0.6;
    potGroup.add(beef);
  }
  const tofu = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.08), tofuMat);
  tofu.position.set(0.09, 0.19, 0.06);
  const negi = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 8), negiMat);
  negi.rotation.z = Math.PI / 2;
  negi.position.set(-0.02, 0.195, 0.09);
  potGroup.add(tofu, negi);

  parent.add(potGroup);
  return potGroup;
}

export function buildApartment256Floor10Interior(): Apartment256Floor10Interior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 12.0;
  const roomD = 9.4;
  const roomH = 4.0;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  const floorMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture('#b68b5e', '#8b623c'),
    roughness: 0.65,
  });
  const plasterMat = new THREE.MeshStandardMaterial({ color: '#f2eadb', roughness: 0.88 });
  const cedarMat = new THREE.MeshStandardMaterial({ color: '#8f5f38', roughness: 0.62 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#4f321e', roughness: 0.6 });
  const norenMat = createFabricMaterial({ color: '#243c5e', roughness: 0.82 });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.2, 0.16, roomD + 0.2),
    darkWoodMat
  );
  ceiling.position.y = roomH + 0.08;
  ceilingGroup.add(ceiling);

  // Walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), plasterMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWallGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), plasterMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), plasterMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWallGroup.add(rightWall);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), plasterMat);
  frontWall.position.set(0, roomH / 2, roomD / 2);
  frontWallGroup.add(frontWall);

  // Elevator on left wall ("10")
  const elevatorSpot = buildElevatorDoorBay(leftWallGroup, roomW, '10', 0.8);

  // Back sushi bar counter + hanging indigo Noren curtains + warm lanterns
  const counter = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.05, 0.92), cedarMat);
  counter.position.set(1.2, 0.525, -3.0);
  counter.castShadow = true;
  counter.receiveShadow = true;
  root.add(counter);

  // Glass sushi display case on counter
  const sushiCase = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.36, 0.42),
    new THREE.MeshStandardMaterial({
      color: '#e8f6ff',
      transparent: true,
      opacity: 0.45,
      roughness: 0.12,
    })
  );
  sushiCase.position.set(1.2, 1.23, -3.12);
  root.add(sushiCase);
  addSushiPlatter(root, 0.75, 1.05, -3.12);
  addSushiPlatter(root, 1.65, 1.05, -3.12);

  // Hanging Noren curtains above sushi bar
  for (let i = 0; i < 5; i++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.72, 0.04), norenMat);
    panel.position.set(-1.3 + i * 1.24, 3.05, -3.0);
    backWallGroup.add(panel);
  }

  // Wooden sushi chef step stool + hinoki cutting board & knife behind the sushi counter
  const chefStoolY = 0.28;
  const chefStool = new THREE.Mesh(new THREE.BoxGeometry(1.5, chefStoolY, 0.62), darkWoodMat);
  chefStool.position.set(1.2, chefStoolY / 2, -3.96);
  chefStool.receiveShadow = true;
  root.add(chefStool);

  const cuttingBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.035, 0.34),
    new THREE.MeshStandardMaterial({ color: '#e6c896', roughness: 0.72 })
  );
  cuttingBoard.position.set(-0.45, 1.07, -3.02);
  root.add(cuttingBoard);
  addSushiPlatter(root, -0.45, 1.09, -3.02);

  // 哥哥兔 — Part-time Sushi Chef props temporarily attached to the real gege RabbitActor!
  // Cute Japanese sushi chef hachimaki (white headband + red knot)
  const hachimakiGroup = new THREE.Group();
  const hachimakiBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.245, 0.032, 8, 24),
    new THREE.MeshStandardMaterial({ color: '#f8f6f0', roughness: 0.75 })
  );
  hachimakiBand.rotation.x = Math.PI / 2;
  const hachimakiKnot = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#c83434', roughness: 0.65 })
  );
  hachimakiKnot.position.set(0.24, 0, 0.04);
  hachimakiGroup.add(hachimakiBand, hachimakiKnot);
  hachimakiGroup.position.set(0, 1.04, 0.02);

  // Shiny chef sushi knife held while preparing nigiri
  const chefKnifeGroup = new THREE.Group();
  const knifeHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8),
    new THREE.MeshStandardMaterial({ color: '#5c3c22', roughness: 0.68 })
  );
  knifeHandle.rotation.x = Math.PI / 2;
  const knifeBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.055, 0.24),
    new THREE.MeshStandardMaterial({ color: '#e6ecf2', metalness: 0.78, roughness: 0.2 })
  );
  knifeBlade.position.set(0, 0.008, 0.19);
  chefKnifeGroup.add(knifeHandle, knifeBlade);
  chefKnifeGroup.position.set(0.26, 0.56, 0.22);

  const GEGE_SUSHI_CHEF_LINES: Record<'zh-TW' | 'en', string[]> = {
    'zh-TW': [
      'いらっしゃいませ！哥哥兔兼職壽司師傅為你握壽司～ 🍣🔪',
      '新鮮三文魚壽司啱啱握好！唔好講俾皓皓知我偷食咗一舊呀～ 🍣😏',
      '做兼職壽司師傅好過喺 256 前台掃地多啦，仲香噴噴添！✨🍣',
      '今日嘅醋飯握得啱啱好，快啲坐低試下我嘅手藝啦～ 🍣💛',
      '收完壽司更就要去公園行下散步，順便落大堂睇下細佬！🌳🐰',
    ],
    en: [
      'Irasshaimase! Part-time sushi chef GeGe at your service~ 🍣🔪',
      'Fresh salmon nigiri coming right up! Don’t tell HaoHao I snuck a piece~ 🍣😏',
      'Part-time sushi chef beats sweeping 256 Reception any day—smells amazing too! ✨🍣',
      'Today’s sushi rice is seasoned just right—have a seat and dig in! 🍣💛',
      'After my sushi shift I’m strolling in the park, then checking on little bro! 🌳🐰',
    ],
  };

  let gegeChefActor: RabbitActor | null = null;
  let gegeChefLineTimer = 1.6;
  let gegeChefLineIndex = 0;

  // Glowing Japanese paper chochin lanterns
  const lanternMats: THREE.MeshStandardMaterial[] = [];
  for (const [lx, lz, col] of [
    [-1.4, -1.6, '#ff684a'],
    [1.2, -1.6, '#fff0c8'],
    [3.8, -1.6, '#ff684a'],
    [2.6, 1.8, '#fff0c8'],
  ] as Array<[number, number, string]>) {
    const lMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: 0.95,
      roughness: 0.5,
    });
    lanternMats.push(lMat);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), lMat);
    lantern.scale.set(1, 1.25, 1);
    lantern.position.set(lx, 3.15, lz);
    ceilingGroup.add(lantern);
  }

  // Two cozy wooden dining tables:
  // Table A (left-center): Sukiyaki hotpot table (NPC diner seat!)
  const tableA = new THREE.Group();
  tableA.position.set(-0.6, 0, 1.35);
  const topA = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.25), darkWoodMat);
  topA.position.y = 0.72;
  topA.castShadow = true;
  tableA.add(topA);
  for (const lx of [-0.78, 0.78]) {
    for (const lz of [-0.46, 0.46]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), darkWoodMat);
      leg.position.set(lx, 0.36, lz);
      tableA.add(leg);
    }
  }
  addSukiyakiPot(tableA, -0.25, 0.76, 0);
  addSushiPlatter(tableA, 0.45, 0.76, 0.05);
  root.add(tableA);

  // Table B (right-center): Player + NPC Sushi & Sukiyaki table!
  const tableB = new THREE.Group();
  tableB.position.set(3.15, 0, 1.35);
  const topB = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.25), darkWoodMat);
  topB.position.y = 0.72;
  topB.castShadow = true;
  tableB.add(topB);
  for (const lx of [-0.78, 0.78]) {
    for (const lz of [-0.46, 0.46]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), darkWoodMat);
      leg.position.set(lx, 0.36, lz);
      tableB.add(leg);
    }
  }
  addSushiPlatter(tableB, -0.35, 0.76, -0.05);
  addSukiyakiPot(tableB, 0.38, 0.76, 0.04);
  root.add(tableB);

  // Wooden dining stools/chairs around tables
  const stoolMat = new THREE.MeshStandardMaterial({ color: '#a8764a', roughness: 0.6 });
  const addChair = (cx: number, cz: number): void => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.56), stoolMat);
    seat.position.set(cx, 0.44, cz);
    seat.castShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), darkWoodMat);
    base.position.set(cx, 0.21, cz);
    root.add(seat, base);
  };
  addChair(-0.6, 0.35); // NPC seat 1 (facing +Z toward Sukiyaki)
  addChair(-0.6, 2.35);
  addChair(3.15, 0.35); // NPC seat 2 (facing +Z toward Sushi)
  addChair(3.15, 2.35); // Player dining seat (facing -Z toward Table B)

  // Warm Japanese restaurant lighting
  root.add(new THREE.HemisphereLight('#fff4df', '#b8946e', 1.1));
  addIndoorShadowSpotLight(root, '#ffdfad', 2.4, 15, 1.25, [1.2, 3.6, 0.2], [1.2, 0.5, 0.2]);

  // Dynamic NPC rabbit diners — borrowed directly from real village RabbitActors (zero clones!)
  const borrowedSnapshots: BorrowedFloorActor[] = [];
  const activeDiners: Floor10Diner[] = [];

  const seatConfigs: Array<{ x: number; y: number; z: number; yaw: number; dish: 'sushi' | 'sukiyaki' }> = [
    { x: -0.6, y: 0.47, z: 0.35, yaw: 0, dish: 'sukiyaki' },
    { x: 3.15, y: 0.47, z: 0.35, yaw: 0, dish: 'sushi' },
  ];

  const releaseBorrowedActors = (): void => {
    if (gegeChefActor) {
      if (hachimakiGroup.parent === gegeChefActor.doll.root) {
        gegeChefActor.doll.root.remove(hachimakiGroup);
      }
      if (chefKnifeGroup.parent === gegeChefActor.doll.root) {
        gegeChefActor.doll.root.remove(chefKnifeGroup);
      }
      gegeChefActor = null;
    }
    for (const snap of borrowedSnapshots) {
      snap.actor.doll.root.position.copy(snap.pos);
      snap.actor.doll.root.rotation.copy(snap.rot);
      snap.actor.doll.root.visible = snap.visible;
    }
    borrowedSnapshots.length = 0;
    activeDiners.length = 0;
  };

  const borrowActor = (actor: RabbitActor): void => {
    borrowedSnapshots.push({
      actor,
      pos: actor.doll.root.position.clone(),
      rot: actor.doll.root.rotation.clone(),
      visible: actor.doll.root.visible,
    });
    actor.doll.setSelected(false);
    actor.doll.root.visible = true;
  };

  const rebuildDiners = (excludeRabbitId: string, rabbits: readonly RabbitActor[]): void => {
    // 85% chance to have 1–2 real village rabbits enjoying sushi or sukiyaki inside!
    const roll = Math.random();
    const count = roll < 0.15 ? 0 : roll < 0.55 ? 1 : 2;
    if (count === 0) return;

    const pool = FLOOR10_CANDIDATE_IDS.map((id) =>
      rabbits.find((r) => r.doll.config.id === id)
    ).filter((r): r is RabbitActor => Boolean(r && isActorBorrowableForFloor(r, excludeRabbitId)));

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    for (let i = 0; i < count && i < seatConfigs.length && i < pool.length; i++) {
      const actor = pool[i];
      const seat = seatConfigs[i];
      borrowActor(actor);
      actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
      actor.doll.root.rotation.set(0, seat.yaw, 0);

      activeDiners.push({
        actor,
        dish: seat.dish,
        lineTimer: 1.5 + i * 2.8,
        lineIndex: Math.floor(Math.random() * 4),
      });
    }
  };

  const colliders: CircleCollider[] = [
    { x: -0.5, z: -3.0, radius: 0.72 },
    { x: 1.2, z: -3.0, radius: 0.78 },
    { x: 2.9, z: -3.0, radius: 0.72 },
    { x: -0.6, z: 1.35, radius: 0.92 },
    { x: 3.15, z: 1.35, radius: 0.92 },
    { x: -0.6, z: 0.35, radius: 0.42 },
    { x: 3.15, z: 0.35, radius: 0.42 },
  ];

  return {
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.8),
    elevatorSpot,
    dineSpot: new THREE.Vector3(3.15, 0, 3.05),
    dineSeatSurface: new THREE.Vector3(3.15, 0.47, 2.35),
    dineSeatYaw: Math.PI,
    roomHalfW: roomW / 2 - 0.65,
    roomHalfD: roomD / 2 - 0.65,
    colliders,
    onEnter(excludeRabbitId: string, rabbits: readonly RabbitActor[]) {
      releaseBorrowedActors();
      rebuildDiners(excludeRabbitId, rabbits);
      // ~80% chance real 哥哥兔 is working his part-time sushi chef shift behind the 10/F counter!
      const gege = rabbits.find((r) => r.doll.config.id === 'gege');
      if (gege && isActorBorrowableForFloor(gege, excludeRabbitId) && Math.random() < 0.8) {
        borrowActor(gege);
        gege.doll.root.position.set(1.2, chefStoolY, -3.96);
        gege.doll.root.rotation.set(0, 0, 0);
        gege.doll.root.add(hachimakiGroup, chefKnifeGroup);
        gegeChefActor = gege;
        gegeChefLineTimer = 1.4;
        gegeChefLineIndex = Math.floor(Math.random() * 5);
      }
    },
    onLeave() {
      releaseBorrowedActors();
    },
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      const entries: LobbyDialogueCloudEntry[] = [];
      if (gegeChefActor) {
        const cfg = gegeChefActor.doll.config;
        entries.push({
          id: cfg.id,
          name: cfg.name,
          furColor: cfg.furColor,
          shirtColor: cfg.shirtColor,
          visible: gegeChefActor.doll.root.visible,
          cloud: gegeChefActor.dialogueCloud,
        });
      }
      for (const diner of activeDiners) {
        const cfg = diner.actor.doll.config;
        entries.push({
          id: cfg.id,
          name: cfg.name,
          furColor: cfg.furColor,
          shirtColor: cfg.shirtColor,
          visible: diner.actor.doll.root.visible,
          cloud: diner.actor.dialogueCloud,
        });
      }
      return entries;
    },
    update(dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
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

      for (let i = 0; i < lanternMats.length; i++) {
        lanternMats[i].emissiveIntensity = 0.92 + Math.sin(elapsed * 2.1 + i * 1.1) * 0.1;
      }

      const loc = getLocale();
      if (gegeChefActor) {
        // Gentle sushi-making sway along the counter + rhythmic knife prep motion
        const swayX = 0.65 + Math.sin(elapsed * 0.65) * 0.95;
        gegeChefActor.doll.root.position.set(swayX, chefStoolY, -3.96);
        gegeChefActor.doll.root.rotation.y = Math.sin(elapsed * 0.65) * 0.18;
        chefKnifeGroup.rotation.x = Math.sin(elapsed * 6.0) * 0.24;
        gegeChefActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0.4,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          expression: 'happy',
        });
        gegeChefLineTimer -= dt;
        if (gegeChefLineTimer <= 0) {
          const pool = GEGE_SUSHI_CHEF_LINES[loc];
          const text = pool[gegeChefLineIndex % pool.length];
          gegeChefLineIndex = (gegeChefLineIndex + 1) % pool.length;
          gegeChefActor.dialogueCloud.showTemporaryLine(text, 4.6);
          gegeChefLineTimer = 5.8 + Math.random() * 2.4;
        }
        gegeChefActor.dialogueCloud.deferRandomLine(2.5, true);
        gegeChefActor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }
      for (const diner of activeDiners) {
        diner.actor.doll.updateAnimation({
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
        diner.lineTimer -= dt;
        if (diner.lineTimer <= 0) {
          const pool =
            diner.dish === 'sushi' ? FLOOR10_SUSHI_LINES[loc] : FLOOR10_SUKIYAKI_LINES[loc];
          const text = pool[diner.lineIndex % pool.length];
          diner.lineIndex = (diner.lineIndex + 1) % pool.length;
          diner.actor.dialogueCloud.showTemporaryLine(text, 4.4);
          diner.lineTimer = 6.2 + Math.random() * 2.8;
        }
        diner.actor.dialogueCloud.deferRandomLine(2.5, true);
        diner.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }
    },
  };
}

// ============================================================================
// 9/F — MIDDLE EASTERN RESTAURANT (中東餐廳)
// ============================================================================
function createPersianCarpetTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8b242c';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 18;
  ctx.strokeRect(22, 22, size - 44, size - 44);
  ctx.strokeStyle = '#1e3c5c';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, size - 96, size - 96);
  // Central geometric medallion
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(size / 2, 110);
  ctx.lineTo(size - 110, size / 2);
  ctx.lineTo(size / 2, size - 110);
  ctx.lineTo(110, size / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e3c5c';
  ctx.beginPath();
  ctx.moveTo(size / 2, 165);
  ctx.lineTo(size - 165, size / 2);
  ctx.lineTo(size / 2, size - 165);
  ctx.lineTo(165, size / 2);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addMezzeAndTea(parent: THREE.Group, x: number, y: number, z: number): void {
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d8ae52',
    metalness: 0.78,
    roughness: 0.24,
  });
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.025, 22), brassMat);
  tray.position.set(x, y + 0.015, z);
  parent.add(tray);

  // Hummus bowl
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 0.05, 14),
    new THREE.MeshStandardMaterial({ color: '#e9d8a6', roughness: 0.5 })
  );
  bowl.position.set(x - 0.14, y + 0.05, z - 0.06);
  parent.add(bowl);

  // Kebab skewer platter
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.12, 0.02, 16),
    new THREE.MeshStandardMaterial({ color: '#f5efe6', roughness: 0.4 })
  );
  plate.position.set(x + 0.13, y + 0.035, z - 0.05);
  parent.add(plate);
  const meatMat = new THREE.MeshStandardMaterial({ color: '#8f4324', roughness: 0.65 });
  for (let i = -1; i <= 1; i++) {
    const chunk = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, 0.055), meatMat);
    chunk.position.set(x + 0.13 + i * 0.055, y + 0.065, z - 0.05);
    parent.add(chunk);
  }

  // Ornate Moroccan brass teapot + mint tea glass
  const potBody = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), brassMat);
  potBody.position.set(x - 0.02, y + 0.095, z + 0.14);
  const potLid = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 12), brassMat);
  potLid.position.set(x - 0.02, y + 0.18, z + 0.14);
  const teaGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.022, 0.08, 12),
    new THREE.MeshStandardMaterial({
      color: '#d99a36',
      transparent: true,
      opacity: 0.82,
      roughness: 0.2,
    })
  );
  teaGlass.position.set(x + 0.12, y + 0.065, z + 0.15);
  parent.add(potBody, potLid, teaGlass);
}

export function buildApartment256Floor9Interior(): Apartment256Floor9Interior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 12.0;
  const roomD = 9.4;
  const roomH = 4.2;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  const sandstoneMat = new THREE.MeshStandardMaterial({ color: '#e6cfa8', roughness: 0.85 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: '#b5563b', roughness: 0.82 });
  const tileFloorMat = new THREE.MeshStandardMaterial({ color: '#d7b98e', roughness: 0.58 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d8b464',
    metalness: 0.74,
    roughness: 0.26,
  });
  const velvetMat = createFabricMaterial({ color: '#7a1f2b', roughness: 0.86 });
  const tealPillowMat = createFabricMaterial({ color: '#1f6c78', roughness: 0.84 });
  const goldPillowMat = createFabricMaterial({ color: '#d9a13b', roughness: 0.84 });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), tileFloorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.2, 0.16, roomD + 0.2),
    new THREE.MeshStandardMaterial({ color: '#5c2c24', roughness: 0.84 })
  );
  ceiling.position.y = roomH + 0.08;
  ceilingGroup.add(ceiling);

  // Walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), sandstoneMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWallGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), sandstoneMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), sandstoneMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWallGroup.add(rightWall);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), sandstoneMat);
  frontWall.position.set(0, roomH / 2, roomD / 2);
  frontWallGroup.add(frontWall);

  // Elevator on left wall ("9")
  const elevatorSpot = buildElevatorDoorBay(leftWallGroup, roomW, '9', 0.8);

  // Decorative Middle Eastern arched alcoves along the back wall
  for (const ax of [-2.4, 0.8, 4.0]) {
    const alcove = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.75, 0.14), terracottaMat);
    alcove.position.set(ax, 1.55, -roomD / 2 + 0.15);
    const archTop = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.12, 10, 22, Math.PI),
      brassMat
    );
    archTop.position.set(ax, 2.4, -roomD / 2 + 0.22);
    backWallGroup.add(alcove, archTop);
  }

  // Persian woven carpet in the center
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 0.03, 5.2),
    new THREE.MeshStandardMaterial({ map: createPersianCarpetTexture(), roughness: 0.92 })
  );
  carpet.position.set(1.2, 0.015, 0.2);
  carpet.receiveShadow = true;
  root.add(carpet);

  // Hanging brass Moroccan lanterns
  const moroccanGlowMats: THREE.MeshStandardMaterial[] = [];
  for (const [lx, lz] of [
    [-0.8, -1.0],
    [1.4, 0.3],
    [3.6, -1.0],
    [1.4, 2.2],
  ]) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.1, 6), brassMat);
    wire.position.set(lx, roomH - 0.55, lz);
    const gMat = new THREE.MeshStandardMaterial({
      color: '#ffcf78',
      emissive: '#ff9d3b',
      emissiveIntensity: 1.25,
      roughness: 0.3,
    });
    moroccanGlowMats.push(gMat);
    const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), gMat);
    lamp.scale.set(0.85, 1.35, 0.85);
    lamp.position.set(lx, roomH - 1.18, lz);
    ceilingGroup.add(wire, lamp);
  }

  // Velvet Middle Eastern Majlis banquette seating + brass dining tables
  const addMajlisBooth = (bx: number, bz: number, rotY: number): void => {
    const booth = new THREE.Group();
    booth.position.set(bx, 0, bz);
    booth.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 0.9), velvetMat);
    seat.position.set(0, 0.21, 0);
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.78, 0.22), velvetMat);
    back.position.set(0, 0.52, -0.36);
    booth.add(seat, back);
    for (const [px, mat] of [
      [-0.75, goldPillowMat],
      [0, tealPillowMat],
      [0.75, goldPillowMat],
    ] as Array<[number, THREE.Material]>) {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.14), mat);
      pillow.position.set(px, 0.56, -0.18);
      pillow.rotation.x = -0.2;
      booth.add(pillow);
    }
    root.add(booth);
  };

  addMajlisBooth(1.2, -2.55, 0);
  addMajlisBooth(4.15, 0.65, -Math.PI / 2);

  // Brass dining tables with mezze platters, kebabs & Moroccan mint tea
  const addBrassTable = (tx: number, tz: number): void => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.58, 16), brassMat);
    base.position.set(tx, 0.29, tz);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.05, 24), brassMat);
    top.position.set(tx, 0.6, tz);
    top.castShadow = true;
    root.add(base, top);
    addMezzeAndTea(root, tx, 0.625, tz);
  };

  addBrassTable(1.2, -1.15);
  addBrassTable(2.75, 0.65);

  // 中東油王兔 (芥花籽油王 & 花生油王) — VIP oil tycoons feasting on the right velvet Majlis booth!
  const canolaDiner = new RabbitDoll(CANOLA_OIL_KING_CONFIG);
  const peanutDiner = new RabbitDoll(PEANUT_OIL_KING_CONFIG);
  canolaDiner.setSelected(false);
  peanutDiner.setSelected(false);
  canolaDiner.root.position.set(3.96, 0.42 - canolaDiner.getSeatedRootOffset(), 0.16);
  canolaDiner.root.rotation.set(0, -Math.PI / 2 - 0.12, 0);
  canolaDiner.root.visible = false;
  root.add(canolaDiner.root);

  peanutDiner.root.position.set(3.96, 0.42 - peanutDiner.getSeatedRootOffset(), 1.14);
  peanutDiner.root.rotation.set(0, -Math.PI / 2 + 0.12, 0);
  peanutDiner.root.visible = false;
  root.add(peanutDiner.root);

  const canolaCloud = new DialogueCloud(
    'canolaOilKing',
    CANOLA_OIL_KING_CONFIG.capeColor ?? '#c41e18',
    CANOLA_OIL_KING_CONFIG.scale ?? 0.92,
    9562
  );
  canolaCloud.setAutoChatter(false);
  canolaDiner.root.add(canolaCloud.sprite);

  const peanutCloud = new DialogueCloud(
    'peanutOilKing',
    PEANUT_OIL_KING_CONFIG.capeColor ?? '#c81b1a',
    PEANUT_OIL_KING_CONFIG.scale ?? 0.94,
    9563
  );
  peanutCloud.setAutoChatter(false);
  peanutDiner.root.add(peanutCloud.sprite);

  const OIL_KINGS_FLOOR9_CHAT: Record<
    'zh-TW' | 'en',
    Array<{ speaker: 'canola' | 'peanut'; text: string }>
  > = {
    'zh-TW': [
      { speaker: 'canola', text: '阿薩拉姆～呢間 9/F 中東餐廳嘅鷹嘴豆泥淋多啲芥花籽油就最正！👑🛢️' },
      { speaker: 'peanut', text: '哈比比！烤肉串一定要掃我嘅頂級花生油先至香到震！🍢🥜' },
      { speaker: 'canola', text: '今日國際芥花籽油價又升咗！再加多兩壺摩洛哥薄荷茶！🫖💰' },
      { speaker: 'peanut', text: '小意思～我剛簽完十億桶花生油合約，成張檯我埋單！💸👑' },
      { speaker: 'canola', text: '食飽一陣落樓下 256 大堂張雲石梳化歎冷氣傾下石油大計～ 🛋️✨' },
      { speaker: 'peanut', text: '好！記住戴好我哋頂紅絨毛帽斗篷，油王氣場唔可以輸！👑🔥' },
    ],
    en: [
      { speaker: 'canola', text: 'Salaam~ This 9/F hummus tastes royal with extra golden canola oil! 👑🛢️' },
      { speaker: 'peanut', text: 'Habibi! Brush these kebabs with my finest peanut oil for peak aroma! 🍢🥜' },
      { speaker: 'canola', text: 'Canola oil futures are up again—bring two more pots of Moroccan mint tea! 🫖💰' },
      { speaker: 'peanut', text: 'Pocket change~ Just closed a billion-barrel peanut oil deal—dinner is on me! 💸👑' },
      { speaker: 'canola', text: 'After this feast, let’s lounge on the 256 Lobby sofa and talk oil empires~ 🛋️✨' },
      { speaker: 'peanut', text: 'Agreed! Keep our red fur-trimmed capes spotless—oil royalty never slips! 👑🔥' },
    ],
  };

  let oilKingsInFloor9 = false;
  let floor9OilChatTimer = 1.4;
  let floor9OilChatStep = 0;

  // Warm amber lighting
  root.add(new THREE.HemisphereLight('#ffe9c2', '#8f5938', 1.05));
  addIndoorShadowSpotLight(root, '#ffc978', 2.5, 15, 1.25, [1.4, 3.6, 0.2], [1.4, 0.4, 0.2]);

  const colliders: CircleCollider[] = [
    { x: 1.2, z: -2.55, radius: 0.95 },
    { x: 4.15, z: 0.65, radius: 0.95 },
    { x: 1.2, z: -1.15, radius: 0.72 },
    { x: 2.75, z: 0.65, radius: 0.72 },
  ];

  return {
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.8),
    elevatorSpot,
    dineSpot: new THREE.Vector3(1.2, 0, -0.05),
    dineSeatSurface: new THREE.Vector3(1.2, 0.42, -2.35),
    dineSeatYaw: 0,
    roomHalfW: roomW / 2 - 0.65,
    roomHalfD: roomD / 2 - 0.65,
    colliders,
    onEnter() {
      // ~85% chance both Middle Eastern Oil King rabbits are feasting on the 9/F Majlis booth!
      oilKingsInFloor9 = Math.random() < 0.85;
      canolaDiner.root.visible = oilKingsInFloor9;
      peanutDiner.root.visible = oilKingsInFloor9;
      floor9OilChatTimer = 1.3;
      floor9OilChatStep = Math.floor(Math.random() * 6);
    },
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      return [
        {
          id: 'canolaOilKing',
          name: CANOLA_OIL_KING_CONFIG.name,
          furColor: CANOLA_OIL_KING_CONFIG.furColor,
          shirtColor: CANOLA_OIL_KING_CONFIG.capeColor ?? '#c41e18',
          visible: oilKingsInFloor9,
          cloud: canolaCloud,
        },
        {
          id: 'peanutOilKing',
          name: PEANUT_OIL_KING_CONFIG.name,
          furColor: PEANUT_OIL_KING_CONFIG.furColor,
          shirtColor: PEANUT_OIL_KING_CONFIG.capeColor ?? '#c81b1a',
          visible: oilKingsInFloor9,
          cloud: peanutCloud,
        },
      ];
    },
    update(dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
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
      for (let i = 0; i < moroccanGlowMats.length; i++) {
        moroccanGlowMats[i].emissiveIntensity = 1.2 + Math.sin(elapsed * 2.4 + i * 0.9) * 0.14;
      }
      if (oilKingsInFloor9) {
        canolaDiner.updateAnimation({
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
        peanutDiner.updateAnimation({
          dt,
          elapsed: elapsed + 0.85,
          speed: 0,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          sitting: true,
          expression: 'happy',
        });
        floor9OilChatTimer -= dt;
        if (floor9OilChatTimer <= 0) {
          const script = OIL_KINGS_FLOOR9_CHAT[getLocale()];
          const entry = script[floor9OilChatStep % script.length];
          floor9OilChatStep = (floor9OilChatStep + 1) % script.length;
          if (entry.speaker === 'canola') {
            canolaCloud.showTemporaryLine(entry.text, 4.6);
          } else {
            peanutCloud.showTemporaryLine(entry.text, 4.6);
          }
          floor9OilChatTimer = 5.2;
        }
        canolaCloud.update(dt, elapsed, false, 0, false, false);
        peanutCloud.update(dt, elapsed, false, 0, false, false);
      }
    },
  };
}

// ============================================================================
// 7/F — HOTPOT RESTAURANT (256 滾滾火鍋店 🍲🔥)
// ============================================================================
const FLOOR7_HOTPOT_LINES: Record<'zh-TW' | 'en', string[]> = {
  'zh-TW': [
    '鴛鴦鍋滾起啦！麻辣紅湯涮肥牛三秒就食得～ 🍲🔥',
    '我鍾意清甜白湯加手打魚蛋同鮮甜紅蘿蔔！🥕🍲',
    '256 七樓打邊爐冷氣夠凍、湯底夠香，超正呀！❄️🔥',
    '去醬料吧撈返碗沙茶醬＋蔥花＋蒜蓉先最正宗！🥣✨',
    '呢碟手切肥牛同響鈴捲點解一落鍋就唔見晒嘅？！😂🍲',
  ],
  en: [
    'The yin-yang hotpot is bubbling! Three seconds for sliced beef in mala broth~ 🍲🔥',
    'I love the creamy white broth with bouncy fishballs and sweet carrots! 🥕🍲',
    'Cold AC + sizzling hotpot on 7/F of 256 Residence is pure perfection! ❄️🔥',
    'Mixing satay sauce, scallions & garlic at the condiment bar is a must! 🥣✨',
    'Wait, who ate all the beef rolls the second I dropped them in?! 😂🍲',
  ],
};

function addYinYangHotpotSet(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  steamPuffs: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number }>
): void {
  // Glowing recessed induction burner ring
  const burner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.38, 0.02, 24),
    new THREE.MeshStandardMaterial({
      color: '#25262b',
      emissive: '#ff4b2b',
      emissiveIntensity: 0.45,
      roughness: 0.35,
    })
  );
  burner.position.set(x, y + 0.01, z);
  parent.add(burner);

  // Gleaming stainless steel hotpot vessel + center S-divider
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#d8dee6',
    metalness: 0.78,
    roughness: 0.22,
  });
  const potWall = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.28, 0.16, 24, 1, true), steelMat);
  potWall.position.set(x, y + 0.095, z);
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.018, 8, 24), steelMat);
  potRim.rotation.x = Math.PI / 2;
  potRim.position.set(x, y + 0.175, z);
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.62), steelMat);
  divider.position.set(x, y + 0.095, z);
  parent.add(potWall, potRim, divider);

  // Spicy red mala broth half (left) & creamy golden bone broth half (right)
  const malaHalf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 0.02, 18, 1, false, Math.PI, Math.PI),
    new THREE.MeshStandardMaterial({
      color: '#b82114',
      emissive: '#6e1108',
      emissiveIntensity: 0.35,
      roughness: 0.22,
    })
  );
  malaHalf.position.set(x, y + 0.145, z);
  const whiteHalf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 0.02, 18, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({
      color: '#f2e3bc',
      emissive: '#a68b52',
      emissiveIntensity: 0.18,
      roughness: 0.25,
    })
  );
  whiteHalf.position.set(x, y + 0.145, z);
  parent.add(malaHalf, whiteHalf);

  // Side platters: marbled beef rolls, fishballs & fresh veggies
  const plateMat = new THREE.MeshStandardMaterial({ color: '#f7f3eb', roughness: 0.35 });
  const beefPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.02, 16), plateMat);
  beefPlate.position.set(x - 0.56, y + 0.015, z - 0.12);
  parent.add(beefPlate);
  const beefMat = new THREE.MeshStandardMaterial({ color: '#b53a32', roughness: 0.55 });
  for (let i = -1; i <= 1; i++) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 8), beefMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(x - 0.56, y + 0.045, z - 0.12 + i * 0.065);
    parent.add(roll);
  }

  const vegPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.02, 16), plateMat);
  vegPlate.position.set(x + 0.56, y + 0.015, z + 0.12);
  parent.add(vegPlate);
  const vegMat = new THREE.MeshStandardMaterial({ color: '#4d9c48', roughness: 0.72 });
  const fishballMat = new THREE.MeshStandardMaterial({ color: '#f5e2ba', roughness: 0.45 });
  for (let i = 0; i < 4; i++) {
    const item = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 10, 8),
      i % 2 === 0 ? vegMat : fishballMat
    );
    item.position.set(
      x + 0.56 + (i % 2 === 0 ? -0.05 : 0.05),
      y + 0.05,
      z + 0.12 + (i < 2 ? -0.05 : 0.05)
    );
    parent.add(item);
  }

  // Rising steam puffs above the bubbling hotpot
  const steamMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  for (let s = 0; s < 3; s++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), steamMat);
    const sx = x + (s - 1) * 0.12;
    const sy = y + 0.28 + s * 0.14;
    const sz = z + (s % 2 === 0 ? -0.05 : 0.06);
    puff.position.set(sx, sy, sz);
    parent.add(puff);
    steamPuffs.push({ mesh: puff, baseX: sx, baseY: y + 0.24, baseZ: sz, phase: s * 2.1 + x });
  }
}

export function buildApartment256Floor7Interior(): Apartment256Floor7Interior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 12.0;
  const roomD = 9.4;
  const roomH = 4.0;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  const floorMat = new THREE.MeshStandardMaterial({ color: '#3b3330', roughness: 0.65 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#6b2321', roughness: 0.84 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#5c3621', roughness: 0.62 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e0b85c',
    metalness: 0.72,
    roughness: 0.26,
  });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.2, 0.16, roomD + 0.2),
    new THREE.MeshStandardMaterial({ color: '#2b1815', roughness: 0.85 })
  );
  ceiling.position.y = roomH + 0.08;
  ceilingGroup.add(ceiling);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), wallMat);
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

  // Elevator on left wall ("7")
  const elevatorSpot = buildElevatorDoorBay(leftWallGroup, roomW, '7', 0.8);

  // Illuminated bilingual Hotpot Restaurant signboard on the back wall
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 144;
  const sCtx = signCanvas.getContext('2d')!;
  sCtx.fillStyle = '#3b0e0c';
  sCtx.fillRect(0, 0, 512, 144);
  sCtx.strokeStyle = '#e6bd63';
  sCtx.lineWidth = 8;
  sCtx.strokeRect(8, 8, 496, 128);
  sCtx.textAlign = 'center';
  sCtx.textBaseline = 'middle';
  sCtx.fillStyle = '#ffe9b0';
  sCtx.font = 'bold 46px "Noto Sans TC", "PingFang TC", sans-serif';
  sCtx.fillText('🍲 256 滾滾火鍋店', 256, 58);
  sCtx.fillStyle = '#ff9d66';
  sCtx.font = 'bold 22px "Helvetica Neue", Arial, sans-serif';
  sCtx.fillText('7/F · YIN-YANG HOTPOT RESTAURANT', 256, 108);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.05, 0.09),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: new THREE.Color('#ffcf86'),
      emissiveMap: signTex,
      emissiveIntensity: 0.6,
      roughness: 0.35,
    })
  );
  signMesh.position.set(1.2, 2.75, -roomD / 2 + 0.18);
  backWallGroup.add(signMesh);

  // Self-serve hotpot sauce & condiment bar along the back wall (醬料吧)
  const sauceBar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.96, 0.86), woodMat);
  sauceBar.position.set(1.2, 0.48, -3.55);
  sauceBar.castShadow = true;
  sauceBar.receiveShadow = true;
  root.add(sauceBar);
  const sauceColors = ['#3d7a37', '#b5281c', '#6e4522', '#e8d7a5', '#362118', '#d97a29'];
  for (let i = 0; i < sauceColors.length; i++) {
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.11, 0.1, 14),
      new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.35 })
    );
    bowl.position.set(-0.7 + i * 0.76, 1.01, -3.55);
    const sauce = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.02, 12),
      new THREE.MeshStandardMaterial({ color: sauceColors[i], roughness: 0.3 })
    );
    sauce.position.set(-0.7 + i * 0.76, 1.06, -3.55);
    root.add(bowl, sauce);
  }

  // Glowing red Chinese hotpot lanterns overhead
  const lanternMats: THREE.MeshStandardMaterial[] = [];
  for (const [lx, lz] of [
    [-0.9, -1.2],
    [1.2, -1.2],
    [3.3, -1.2],
    [-0.6, 1.35],
    [3.15, 1.35],
  ]) {
    const lMat = new THREE.MeshStandardMaterial({
      color: '#ff4b33',
      emissive: '#ff361c',
      emissiveIntensity: 1.0,
      roughness: 0.42,
    });
    lanternMats.push(lMat);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), lMat);
    lantern.scale.set(1.05, 1.22, 1.05);
    lantern.position.set(lx, 3.15, lz);
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 10), goldMat);
    trim.position.set(lx, 3.44, lz);
    ceilingGroup.add(lantern, trim);
  }

  const steamPuffs: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
  }> = [];

  // Two hotpot tables with Yin-Yang divided bubbling pots
  const buildHotpotTable = (tx: number, tz: number): void => {
    const tbl = new THREE.Group();
    tbl.position.set(tx, 0, tz);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.09, 1.32), woodMat);
    top.position.y = 0.72;
    top.castShadow = true;
    top.receiveShadow = true;
    tbl.add(top);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.7, 0.65), woodMat);
    base.position.y = 0.35;
    tbl.add(base);
    addYinYangHotpotSet(tbl, 0, 0.765, 0, steamPuffs);
    root.add(tbl);
  };

  buildHotpotTable(-0.6, 1.35);
  buildHotpotTable(3.15, 1.35);

  const chairMat = new THREE.MeshStandardMaterial({ color: '#8f2922', roughness: 0.72 });
  const addChair = (cx: number, cz: number): void => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.58), chairMat);
    seat.position.set(cx, 0.44, cz);
    seat.castShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.41, 0.42), woodMat);
    base.position.set(cx, 0.205, cz);
    root.add(seat, base);
  };
  addChair(-0.6, 0.32); // NPC seat 1
  addChair(-0.6, 2.38);
  addChair(3.15, 0.32); // NPC seat 2
  addChair(3.15, 2.38); // Player dining seat

  // Warm cozy hotpot restaurant lighting
  root.add(new THREE.HemisphereLight('#ffe8cc', '#7a3428', 1.15));
  addIndoorShadowSpotLight(root, '#ffd2a0', 2.5, 15, 1.25, [1.2, 3.6, 0.4], [1.2, 0.5, 0.4]);

  // Dynamic NPC rabbit hotpot diners — borrowed directly from real village RabbitActors (zero clones!)
  const borrowedSnapshots: BorrowedFloorActor[] = [];
  const activeDiners: Array<{
    actor: RabbitActor;
    lineTimer: number;
    lineIndex: number;
  }> = [];

  const seatConfigs = [
    { x: -0.6, y: 0.47, z: 0.32, yaw: 0 },
    { x: 3.15, y: 0.47, z: 0.32, yaw: 0 },
  ];

  const releaseBorrowedActors = (): void => {
    for (const snap of borrowedSnapshots) {
      snap.actor.doll.root.position.copy(snap.pos);
      snap.actor.doll.root.rotation.copy(snap.rot);
      snap.actor.doll.root.visible = snap.visible;
    }
    borrowedSnapshots.length = 0;
    activeDiners.length = 0;
  };

  const rebuildDiners = (excludeRabbitId: string, rabbits: readonly RabbitActor[]): void => {
    releaseBorrowedActors();
    const pool = FLOOR10_CANDIDATE_IDS.map((id) =>
      rabbits.find((r) => r.doll.config.id === id)
    ).filter((r): r is RabbitActor => Boolean(r && isActorBorrowableForFloor(r, excludeRabbitId)));

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const count = Math.random() < 0.35 ? 1 : 2;
    for (let i = 0; i < count && i < seatConfigs.length && i < pool.length; i++) {
      const actor = pool[i];
      const seat = seatConfigs[i];
      borrowedSnapshots.push({
        actor,
        pos: actor.doll.root.position.clone(),
        rot: actor.doll.root.rotation.clone(),
        visible: actor.doll.root.visible,
      });
      actor.doll.setSelected(false);
      actor.doll.root.visible = true;
      actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
      actor.doll.root.rotation.set(0, seat.yaw, 0);

      activeDiners.push({
        actor,
        lineTimer: 1.5 + i * 2.8,
        lineIndex: Math.floor(Math.random() * 5),
      });
    }
  };

  const colliders: CircleCollider[] = [
    { x: -0.5, z: -3.55, radius: 0.72 },
    { x: 1.2, z: -3.55, radius: 0.78 },
    { x: 2.9, z: -3.55, radius: 0.72 },
    { x: -0.6, z: 1.35, radius: 0.96 },
    { x: 3.15, z: 1.35, radius: 0.96 },
    { x: -0.6, z: 0.32, radius: 0.42 },
    { x: 3.15, z: 0.32, radius: 0.42 },
  ];

  return {
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.8),
    elevatorSpot,
    dineSpot: new THREE.Vector3(3.15, 0, 3.08),
    dineSeatSurface: new THREE.Vector3(3.15, 0.47, 2.38),
    dineSeatYaw: Math.PI,
    roomHalfW: roomW / 2 - 0.65,
    roomHalfD: roomD / 2 - 0.65,
    colliders,
    onEnter(excludeRabbitId: string, rabbits: readonly RabbitActor[]) {
      rebuildDiners(excludeRabbitId, rabbits);
    },
    onLeave() {
      releaseBorrowedActors();
    },
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      return activeDiners.map((d) => ({
        id: d.actor.doll.config.id,
        name: d.actor.doll.config.name,
        furColor: d.actor.doll.config.furColor,
        shirtColor: d.actor.doll.config.shirtColor,
        visible: d.actor.doll.root.visible,
        cloud: d.actor.dialogueCloud,
      }));
    },
    update(dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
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

      for (let i = 0; i < lanternMats.length; i++) {
        lanternMats[i].emissiveIntensity = 0.96 + Math.sin(elapsed * 2.2 + i * 1.1) * 0.12;
      }

      // Gently animate rising hotpot steam puffs
      for (const puff of steamPuffs) {
        const cycle = ((elapsed * 0.55 + puff.phase) % 1 + 1) % 1;
        puff.mesh.position.y = puff.baseY + cycle * 0.62;
        puff.mesh.position.x = puff.baseX + Math.sin(elapsed * 2.1 + puff.phase) * 0.05;
        const sc = 0.65 + cycle * 0.95;
        puff.mesh.scale.setScalar(sc);
      }

      const loc = getLocale();
      for (const diner of activeDiners) {
        diner.actor.doll.updateAnimation({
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
        diner.lineTimer -= dt;
        if (diner.lineTimer <= 0) {
          const pool = FLOOR7_HOTPOT_LINES[loc];
          const text = pool[diner.lineIndex % pool.length];
          diner.lineIndex = (diner.lineIndex + 1) % pool.length;
          diner.actor.dialogueCloud.showTemporaryLine(text, 4.5);
          diner.lineTimer = 6.0 + Math.random() * 2.6;
        }
        diner.actor.dialogueCloud.deferRandomLine(2.5, true);
        diner.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }
    },
  };
}

const FLOOR8_DESSERT_LINES: Record<'zh-TW' | 'en', readonly string[]> = {
  'zh-TW': [
    '呢碗楊枝甘露好香甜呀！芒果粒勁多又唔會太甜～ 🥭🍮✨',
    '士多啤梨忌廉蛋糕好鬆軟，食完即刻好幸福～ 🍓🍰💛',
    '抹茶紅豆芭菲配雪糕真係無敵，八樓甜品舖太正啦！🍵🍨',
    '焦糖布丁滑嘟嘟仲有焦糖香，食多一個都得呀～ 🍮😋',
    '256 八樓開咗甜品舖之後，我日日都想落嚟歎下午茶！🎀🧁',
  ],
  en: [
    'This mango pomelo sago is heavenly—loaded with sweet mango! 🥭🍮✨',
    'The strawberry shortcake is cloud-soft! Pure bunny bliss~ 🍓🍰💛',
    'Matcha parfait with red bean and ice cream is unbeatable! 🍵🍨',
    'Silky caramel pudding with toasted glaze—I could eat two! 🍮😋',
    'Since 8/F became a dessert shop, I want afternoon tea here every day! 🎀🧁',
  ],
};

function addDessertTableSpread(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  sparkles: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
  }>
): void {
  const plateMat = new THREE.MeshStandardMaterial({ color: '#fffaf5', roughness: 0.28 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e6c26e',
    metalness: 0.65,
    roughness: 0.25,
  });

  // 1. Mango Pomelo Sago (楊枝甘露) bowl in the center-left
  const sagoBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.09, 18), plateMat);
  sagoBowl.position.set(x - 0.32, y + 0.045, z - 0.08);
  const sagoSoup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.02, 18),
    new THREE.MeshStandardMaterial({ color: '#ffbe3b', roughness: 0.25 })
  );
  sagoSoup.position.set(x - 0.32, y + 0.085, z - 0.08);
  parent.add(sagoBowl, sagoSoup);
  const mangoCubeMat = new THREE.MeshStandardMaterial({ color: '#ff961c', roughness: 0.35 });
  for (const [dx, dz] of [
    [-0.04, -0.02],
    [0.05, 0.01],
    [0.0, 0.05],
  ]) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 0.036), mangoCubeMat);
    cube.position.set(x - 0.32 + dx, y + 0.102, z - 0.08 + dz);
    parent.add(cube);
  }

  // 2. Strawberry Shortcake (士多啤梨忌廉蛋糕) on a pastel saucer
  const cakePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.02, 18), plateMat);
  cakePlate.position.set(x + 0.24, y + 0.01, z - 0.14);
  const sponge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.105, 0.11, 16),
    new THREE.MeshStandardMaterial({ color: '#fff5e4', roughness: 0.55 })
  );
  sponge.position.set(x + 0.24, y + 0.075, z - 0.14);
  const creamRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.024, 16),
    new THREE.MeshStandardMaterial({ color: '#ff8da1', roughness: 0.42 })
  );
  creamRing.position.set(x + 0.24, y + 0.075, z - 0.14);
  const berry = new THREE.Mesh(
    new THREE.ConeGeometry(0.036, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: '#e62e45', roughness: 0.35 })
  );
  berry.rotation.x = Math.PI;
  berry.position.set(x + 0.24, y + 0.155, z - 0.14);
  parent.add(cakePlate, sponge, creamRing, berry);

  // 3. Tall Matcha Parfait (抹茶芭菲) glass
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.48,
    roughness: 0.12,
  });
  const parfaitGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.048, 0.2, 14), glassMat);
  parfaitGlass.position.set(x + 0.54, y + 0.11, z + 0.16);
  const matchaScoop = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#6ea84f', roughness: 0.52 })
  );
  matchaScoop.position.set(x + 0.54, y + 0.215, z + 0.16);
  const wafer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 0.12, 8),
    new THREE.MeshStandardMaterial({ color: '#c4864b', roughness: 0.65 })
  );
  wafer.position.set(x + 0.58, y + 0.25, z + 0.14);
  wafer.rotation.z = -0.35;
  parent.add(parfaitGlass, matchaScoop, wafer);

  // 4. Caramel Pudding (焦糖布丁) on front-left saucer
  const pudPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.02, 16), plateMat);
  pudPlate.position.set(x - 0.02, y + 0.01, z + 0.22);
  const pudBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.078, 0.075, 16),
    new THREE.MeshStandardMaterial({ color: '#ffe38a', roughness: 0.28 })
  );
  pudBody.position.set(x - 0.02, y + 0.055, z + 0.22);
  const caramelTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.057, 0.057, 0.018, 16),
    new THREE.MeshStandardMaterial({ color: '#8f3f14', roughness: 0.18 })
  );
  caramelTop.position.set(x - 0.02, y + 0.095, z + 0.22);
  parent.add(pudPlate, pudBody, caramelTop);

  // Little gold dessert spoons
  for (const [sx, sz] of [
    [-0.12, -0.08],
    [0.12, 0.22],
  ]) {
    const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.008, 0.14), goldMat);
    spoon.position.set(x + sx, y + 0.01, z + sz);
    parent.add(spoon);
  }

  // Gently rising pastel sparkles above the desserts
  const sparkMat = new THREE.MeshBasicMaterial({
    color: '#ffe8a8',
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  for (let s = 0; s < 3; s++) {
    const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), sparkMat);
    const sx = x + (s - 1) * 0.24;
    const sy = y + 0.24 + s * 0.12;
    const sz = z + (s % 2 === 0 ? -0.08 : 0.12);
    spark.position.set(sx, sy, sz);
    parent.add(spark);
    sparkles.push({ mesh: spark, baseX: sx, baseY: y + 0.22, baseZ: sz, phase: s * 2.1 + x });
  }
}

export function buildApartment256Floor8Interior(): Apartment256Floor8Interior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 12.0;
  const roomD = 9.4;
  const roomH = 4.0;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  // Pastel cream & blush checkerboard floor texture
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = 256;
  tileCanvas.height = 256;
  const tCtx = tileCanvas.getContext('2d')!;
  tCtx.fillStyle = '#fff7f0';
  tCtx.fillRect(0, 0, 256, 256);
  tCtx.fillStyle = '#fce4ec';
  tCtx.fillRect(0, 0, 128, 128);
  tCtx.fillRect(128, 128, 128, 128);
  const tileTex = new THREE.CanvasTexture(tileCanvas);
  tileTex.colorSpace = THREE.SRGBColorSpace;
  tileTex.wrapS = THREE.RepeatWrapping;
  tileTex.wrapT = THREE.RepeatWrapping;
  tileTex.repeat.set(6, 5);

  const floorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.42 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#fff2e8', roughness: 0.8 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: '#f8cdd8', roughness: 0.72 });
  const oakMat = new THREE.MeshStandardMaterial({ color: '#d4a373', roughness: 0.52 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: '#fffaf7', roughness: 0.25 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#e6c373',
    metalness: 0.68,
    roughness: 0.26,
  });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.2, 0.16, roomD + 0.2),
    new THREE.MeshStandardMaterial({ color: '#fff8f2', roughness: 0.82 })
  );
  ceiling.position.y = roomH + 0.08;
  ceilingGroup.add(ceiling);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), wallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.1, 1.15, 0.06), wainscotMat);
  backWainscot.position.set(0, 0.575, -roomD / 2 + 0.13);
  backWallGroup.add(backWall, backWainscot);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), wallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, roomH, roomD), wallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, roomD - 0.1), wainscotMat);
  rightWainscot.position.set(roomW / 2 - 0.13, 0.575, 0);
  rightWallGroup.add(rightWall, rightWainscot);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.22), wallMat);
  frontWall.position.set(0, roomH / 2, roomD / 2);
  frontWallGroup.add(frontWall);

  // Elevator on left wall ("8")
  const elevatorSpot = buildElevatorDoorBay(leftWallGroup, roomW, '8', 0.8);

  // Illuminated bilingual Dessert Shop signboard on the back wall
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 144;
  const sCtx = signCanvas.getContext('2d')!;
  sCtx.fillStyle = '#5c2638';
  sCtx.fillRect(0, 0, 512, 144);
  sCtx.strokeStyle = '#ffd1dc';
  sCtx.lineWidth = 8;
  sCtx.strokeRect(8, 8, 496, 128);
  sCtx.textAlign = 'center';
  sCtx.textBaseline = 'middle';
  sCtx.fillStyle = '#fff5f8';
  sCtx.font = 'bold 46px "Noto Sans TC", "PingFang TC", sans-serif';
  sCtx.fillText('🍮 256 甜蜜蜜甜品舖', 256, 58);
  sCtx.fillStyle = '#ffd485';
  sCtx.font = 'bold 22px "Helvetica Neue", Arial, sans-serif';
  sCtx.fillText('8/F · SWEET BUNNY DESSERT SHOP', 256, 108);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.05, 0.09),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: new THREE.Color('#ffd6e4'),
      emissiveMap: signTex,
      emissiveIntensity: 0.58,
      roughness: 0.35,
    })
  );
  signMesh.position.set(0.6, 2.75, -roomD / 2 + 0.18);
  backWallGroup.add(signMesh);

  // Pastel dessert menu board beside the signboard
  const menuCanvas = document.createElement('canvas');
  menuCanvas.width = 256;
  menuCanvas.height = 256;
  const mCtx = menuCanvas.getContext('2d')!;
  mCtx.fillStyle = '#3b4a42';
  mCtx.fillRect(0, 0, 256, 256);
  mCtx.strokeStyle = '#e6c373';
  mCtx.lineWidth = 10;
  mCtx.strokeRect(8, 8, 240, 240);
  mCtx.textAlign = 'center';
  mCtx.fillStyle = '#ffe599';
  mCtx.font = 'bold 26px "Noto Sans TC", sans-serif';
  mCtx.fillText('✨ 今日推介 ✨', 128, 48);
  mCtx.fillStyle = '#fff5f8';
  mCtx.font = '22px "Noto Sans TC", sans-serif';
  mCtx.fillText('🥭 楊枝甘露', 128, 98);
  mCtx.fillText('🍓 士多啤梨蛋糕', 128, 138);
  mCtx.fillText('🍵 抹茶紅豆芭菲', 128, 178);
  mCtx.fillText('🍮 焦糖燉蛋布丁', 128, 218);
  const menuTex = new THREE.CanvasTexture(menuCanvas);
  menuTex.colorSpace = THREE.SRGBColorSpace;
  const menuMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 1.45, 0.07),
    new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.65 })
  );
  menuMesh.position.set(3.75, 2.45, -roomD / 2 + 0.18);
  backWallGroup.add(menuMesh);

  // Chilled glass dessert showcase counter (甜品櫃) along the back wall
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.92, 0.96), oakMat);
  counterBase.position.set(1.2, 0.46, -3.52);
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.48, 0.06, 1.02), marbleMat);
  counterTop.position.set(1.2, 0.95, -3.52);
  root.add(counterBase, counterTop);

  // Glass display case on top of the counter
  const glassCaseMat = new THREE.MeshStandardMaterial({
    color: '#e8f9ff',
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
  });
  const glassCase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.62, 0.72), glassCaseMat);
  glassCase.position.set(0.75, 1.29, -3.52);
  root.add(glassCase);

  // Colorful displayed cakes, macarons & bowls inside the chilled glass showcase
  const showcaseColors = ['#ff85a2', '#ffbe3b', '#7bc47f', '#ffe082', '#d48cff', '#ff6b6b'];
  for (let i = 0; i < showcaseColors.length; i++) {
    const cx = -0.95 + i * 0.68;
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.025, 16), marbleMat);
    tray.position.set(cx, 1.0, -3.52);
    const cake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: showcaseColors[i], roughness: 0.42 })
    );
    cake.position.set(cx, 1.08, -3.52);
    const topping = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#fff9f2' : '#e63946', roughness: 0.35 })
    );
    topping.position.set(cx, 1.17, -3.52);
    root.add(tray, cake, topping);
  }

  // Cute pastel shaved-ice / coffee maker on the right end of the counter
  const machine = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.56, 0.48),
    new THREE.MeshStandardMaterial({ color: '#a8e6cf', roughness: 0.32 })
  );
  machine.position.set(3.4, 1.26, -3.52);
  root.add(machine);

  // Soft glowing pastel pendant lamps overhead
  const lampMats: THREE.MeshStandardMaterial[] = [];
  const lampColors = ['#ffb3c6', '#ffe08a', '#b5ead7', '#ffd6a5', '#ffb3c6'];
  const lampCoords: Array<[number, number]> = [
    [-0.9, -1.2],
    [1.2, -1.2],
    [3.3, -1.2],
    [-0.6, 1.35],
    [3.15, 1.35],
  ];
  for (let i = 0; i < lampCoords.length; i++) {
    const [lx, lz] = lampCoords[i];
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), brassMat);
    cord.position.set(lx, 3.64, lz);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.24, 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: lampColors[i],
        roughness: 0.45,
        side: THREE.DoubleSide,
      })
    );
    shade.position.set(lx, 3.24, lz);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#fff6d6',
      emissive: '#ffdf9e',
      emissiveIntensity: 0.95,
      roughness: 0.25,
    });
    lampMats.push(bulbMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bulbMat);
    bulb.position.set(lx, 3.14, lz);
    ceilingGroup.add(cord, shade, bulb);
  }

  const sparkles: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
  }> = [];

  // Two pastel marble bistro tables loaded with desserts
  const buildDessertTable = (tx: number, tz: number): void => {
    const tbl = new THREE.Group();
    tbl.position.set(tx, 0, tz);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 1.32), marbleMat);
    top.position.y = 0.72;
    top.castShadow = true;
    top.receiveShadow = true;
    tbl.add(top);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.03, 1.35), brassMat);
    rim.position.y = 0.69;
    tbl.add(rim);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 0.68, 16), oakMat);
    base.position.y = 0.34;
    tbl.add(base);
    addDessertTableSpread(tbl, 0, 0.76, 0, sparkles);
    root.add(tbl);
  };

  buildDessertTable(-0.6, 1.35);
  buildDessertTable(3.15, 1.35);

  const pinkChairMat = new THREE.MeshStandardMaterial({ color: '#f4a8be', roughness: 0.68 });
  const mintChairMat = new THREE.MeshStandardMaterial({ color: '#9cd9c2', roughness: 0.68 });
  const addChair = (cx: number, cz: number, mat: THREE.MeshStandardMaterial): void => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.58), mat);
    seat.position.set(cx, 0.44, cz);
    seat.castShadow = true;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.4, 12), oakMat);
    base.position.set(cx, 0.2, cz);
    root.add(seat, base);
  };
  addChair(-0.6, 0.32, pinkChairMat); // NPC seat 1
  addChair(-0.6, 2.38, mintChairMat);
  addChair(3.15, 0.32, mintChairMat); // NPC seat 2
  addChair(3.15, 2.38, pinkChairMat); // Player dining seat

  // Bright, warm pastel dessert cafe lighting
  root.add(new THREE.HemisphereLight('#fff7f0', '#e3b5c4', 1.35));
  addIndoorShadowSpotLight(root, '#ffe8d2', 2.4, 16, 1.3, [1.2, 3.65, 0.4], [1.2, 0.5, 0.4]);

  // Dynamic NPC rabbit diners — borrowed directly from real village RabbitActors (zero clones!)
  const borrowedSnapshots: BorrowedFloorActor[] = [];
  const activeDiners: Array<{
    actor: RabbitActor;
    lineTimer: number;
    lineIndex: number;
  }> = [];

  const seatConfigs = [
    { x: -0.6, y: 0.47, z: 0.32, yaw: 0 },
    { x: 3.15, y: 0.47, z: 0.32, yaw: 0 },
  ];

  const releaseBorrowedActors = (): void => {
    for (const snap of borrowedSnapshots) {
      snap.actor.doll.root.position.copy(snap.pos);
      snap.actor.doll.root.rotation.copy(snap.rot);
      snap.actor.doll.root.visible = snap.visible;
    }
    borrowedSnapshots.length = 0;
    activeDiners.length = 0;
  };

  const rebuildDiners = (excludeRabbitId: string, rabbits: readonly RabbitActor[]): void => {
    releaseBorrowedActors();
    const pool = FLOOR10_CANDIDATE_IDS.map((id) =>
      rabbits.find((r) => r.doll.config.id === id)
    ).filter((r): r is RabbitActor => Boolean(r && isActorBorrowableForFloor(r, excludeRabbitId)));

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const count = Math.random() < 0.35 ? 1 : 2;
    for (let i = 0; i < count && i < seatConfigs.length && i < pool.length; i++) {
      const actor = pool[i];
      const seat = seatConfigs[i];
      borrowedSnapshots.push({
        actor,
        pos: actor.doll.root.position.clone(),
        rot: actor.doll.root.rotation.clone(),
        visible: actor.doll.root.visible,
      });
      actor.doll.setSelected(false);
      actor.doll.root.visible = true;
      actor.doll.root.position.set(seat.x, seat.y - actor.doll.getSeatedRootOffset(), seat.z);
      actor.doll.root.rotation.set(0, seat.yaw, 0);

      activeDiners.push({
        actor,
        lineTimer: 1.5 + i * 2.8,
        lineIndex: Math.floor(Math.random() * 5),
      });
    }
  };

  const colliders: CircleCollider[] = [
    { x: -0.5, z: -3.52, radius: 0.74 },
    { x: 1.2, z: -3.52, radius: 0.8 },
    { x: 2.9, z: -3.52, radius: 0.74 },
    { x: -0.6, z: 1.35, radius: 0.96 },
    { x: 3.15, z: 1.35, radius: 0.96 },
    { x: -0.6, z: 0.32, radius: 0.42 },
    { x: 3.15, z: 0.32, radius: 0.42 },
  ];

  return {
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.8),
    elevatorSpot,
    dineSpot: new THREE.Vector3(3.15, 0, 3.08),
    dineSeatSurface: new THREE.Vector3(3.15, 0.47, 2.38),
    dineSeatYaw: Math.PI,
    roomHalfW: roomW / 2 - 0.65,
    roomHalfD: roomD / 2 - 0.65,
    colliders,
    onEnter(excludeRabbitId: string, rabbits: readonly RabbitActor[]) {
      rebuildDiners(excludeRabbitId, rabbits);
    },
    onLeave() {
      releaseBorrowedActors();
    },
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      return activeDiners.map((d) => ({
        id: d.actor.doll.config.id,
        name: d.actor.doll.config.name,
        furColor: d.actor.doll.config.furColor,
        shirtColor: d.actor.doll.config.shirtColor,
        visible: d.actor.doll.root.visible,
        cloud: d.actor.dialogueCloud,
      }));
    },
    update(dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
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

      for (let i = 0; i < lampMats.length; i++) {
        lampMats[i].emissiveIntensity = 0.9 + Math.sin(elapsed * 1.8 + i * 1.2) * 0.1;
      }

      // Gently animate floating sweet sparkles above the desserts
      for (const sp of sparkles) {
        const cycle = ((elapsed * 0.45 + sp.phase) % 1 + 1) % 1;
        sp.mesh.position.y = sp.baseY + cycle * 0.45;
        sp.mesh.position.x = sp.baseX + Math.sin(elapsed * 2.0 + sp.phase) * 0.04;
        sp.mesh.rotation.y = elapsed * 2.4 + sp.phase;
        const sc = Math.sin(cycle * Math.PI) * 1.15;
        sp.mesh.scale.setScalar(Math.max(0.05, sc));
      }

      const loc = getLocale();
      for (const diner of activeDiners) {
        diner.actor.doll.updateAnimation({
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
        diner.lineTimer -= dt;
        if (diner.lineTimer <= 0) {
          const pool = FLOOR8_DESSERT_LINES[loc];
          const text = pool[diner.lineIndex % pool.length];
          diner.lineIndex = (diner.lineIndex + 1) % pool.length;
          diner.actor.dialogueCloud.showTemporaryLine(text, 4.5);
          diner.lineTimer = 6.0 + Math.random() * 2.6;
        }
        diner.actor.dialogueCloud.deferRandomLine(2.5, true);
        diner.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }
    },
  };
}

// -----------------------------------------------------------------------------
// 6/F — KEIKAROU CHINESE RESTAURANT (桂花樓 · 相葉雅兔掌廚 + 王柏然呼喝!)
// -----------------------------------------------------------------------------

const FLOOR6_AIBA_CHEF_LINES = {
  'zh-TW': [
    '歡迎光臨 6/F 桂花樓！招牌千葉炒飯新鮮出鑊啦～ 🍳🍜',
    '脆卜卜春卷同麻婆豆腐馬上送上，大家慢慢歎呀～ 🥟🔥',
    '拋鑊拋到好有鑊氣！喺桂花樓煮飯俾大家食最開心啦～ 😊💚',
    '今日試下加多啲秘製蔥花，香味飄到落大堂啦！🌿✨',
  ],
  en: [
    'Welcome to 6/F Keikarou! Signature Chiba fried rice fresh from the wok~ 🍳🍜',
    'Crispy spring rolls & sizzling mapo tofu coming right up~ 🥟🔥',
    'Wok hei is on point! Cooking for everyone at Keikarou makes me so happy~ 😊💚',
    'Adding extra scallions today—smells amazing all the way to the lobby! 🌿✨',
  ],
};

const FLOOR6_WANG_BARK_TRIOS: Record<'zh-TW' | 'en', Array<[string, string, string]>> = {
  'zh-TW': [
    [
      '喂！相葉雅兔！！我講過梁敏嬋唔食紅蘿蔔㗎嘛！！點解碟炒飯仲有紅蘿蔔粒呀？！快啲重新炒過！！😤🥕',
      '哎呀對唔住呀梁敏嬋、王柏然！我即刻重新炒一碟「全走紅蘿蔔」招牌炒飯！！😅🍳',
      '哎呀王柏然唔好咁大聲呼喝相葉ちゃん啦～紅蘿蔔粒我夾俾你食咪得囉！😍💚',
    ],
    [
      '喂！相葉雅兔！！呢碟春卷餡係咪落咗紅蘿蔔絲呀？！梁敏嬋唔食紅蘿蔔㗎，唔好再落啦！！😤🔥',
      '係係係！！馬上幫梁敏嬋炸一碟純鮮肉走紅蘿蔔脆春卷，絕對一粒都冇！😅🥟',
      '相葉ちゃん已經好細心好親民啦～多謝你特登幫我重整呀相葉ちゃん！💖✨',
    ],
    [
      '喂！夥計相葉雅兔！！幫我老婆斟杯熱茶，順便記住之後每道菜全部走紅蘿蔔！！聽到未呀？！😤🫖',
      '收到晒收到晒！！全桌走紅蘿蔔、熱茶馬上送到！王柏然同梁敏嬋慢慢歎～ 😅🍵',
      '哈哈王柏然你淨係喺相葉ちゃん面前咁惡㗎咋～不過多謝你記住我唔食紅蘿蔔啦☺️💚',
    ],
    [
      '喂！唔好成日對住梁敏嬋笑住炒餸呀！專心挑走晒啲紅蘿蔔粒先啦相葉雅兔！！😤💢',
      '明白明白！我一粒一粒檢查清楚先上碟，保證梁敏嬋食得開心、王柏然滿意～ 😄🍳',
      '見到相葉ちゃん喺廚房咁落力拋鑊，我食咩都覺得特別好味呀！！😍💚',
    ],
  ],
  en: [
    [
      'HEY! Aiba-tu!! I told you Man Sim does NOT eat carrots!! Why are there carrot bits in the fried rice?! Remake it now!! 😤🥕',
      'Oh no, so sorry Man Sim and Pak Yin! Making a 100% carrot-free fried rice right away!! 😅🍳',
      'Aww Pak Yin, don’t bark so loudly at Aiba-chan~ I’ll just pass the carrot bits to you! 😍💚',
    ],
    [
      'HEY! Aiba-tu!! Are there shredded carrots in these spring rolls?! Man Sim doesn’t eat carrots—leave them out!! 😤🔥',
      'Yes sir!! Frying a fresh batch of zero-carrot crispy spring rolls for Man Sim right now! 😅🥟',
      'Aiba-chan is already so sweet and attentive~ Thank you for remaking them, Aiba-chan! 💖✨',
    ],
    [
      'HEY! Waiter Aiba-tu!! Refill my wife’s tea—and remember, NO CARROTS in any dish for Man Sim!! Got it?! 😤🫖',
      'Loud and clear!! Zero carrots for the whole table and hot tea coming right up~ 😅🍵',
      'Haha Pak Yin, you only act this bossy around Aiba-chan~ Thanks for remembering I hate carrots though ☺️💚',
    ],
    [
      'HEY! Stop smiling at Man Sim while tossing the wok and make sure every single carrot piece is gone!! 😤💢',
      'You got it! Inspecting every grain myself so Man Sim enjoys every bite~ 😄🍳',
      'Watching Aiba-chan cook so passionately makes everything taste twice as delicious!! 😍💚',
    ],
  ],
};

const FLOOR6_DINER_LINES = {
  'zh-TW': [
    '6/F 桂花樓嘅炒飯真係粒粒分明超有鑊氣呀～ 🍜✨',
    '相葉ちゃん親手炸嘅春卷外脆內軟好好食！🥟💚',
    '麻婆豆腐配白飯簡直係人間美味～ 🌶️🍚',
    '王柏然同梁敏嬋又一齊喺隔籬枱撐枱腳，王柏然仲係咁呼喝相葉雅兔走紅蘿蔔哈哈！😂🥕',
  ],
  en: [
    '6/F Keikarou’s fried rice has the best wok hei in the kingdom~ 🍜✨',
    'Aiba-chan’s crispy spring rolls are so good! 🥟💚',
    'Mapo tofu over steamed rice is pure comfort food~ 🌶️🍚',
    'Pak Yin and Man Sim are on a dinner date at the next table—and he’s barking about no carrots again haha! 😂🥕',
  ],
};

function createKeikarouSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#5c1111';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#e5b84b';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);
  ctx.fillStyle = '#ffd966';
  ctx.font = 'bold 74px "Noto Serif TC", "Songti TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('桂 花 樓', canvas.width / 2, 74);
  ctx.fillStyle = '#f5dfb0';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('KEIKAROU · CHIBA CHINESE KITCHEN', canvas.width / 2, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildApartment256Floor6Interior(): Apartment256Floor6Interior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 11.2;
  const roomD = 9.6;
  const roomH = 4.2;

  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(leftWallGroup, rightWallGroup, backWallGroup, frontWallGroup, ceilingGroup);

  // Warm Chinese lacquer & dark wood materials
  const floorMat = new THREE.MeshStandardMaterial({ color: '#4d2b1c', roughness: 0.78 });
  const upperWallMat = new THREE.MeshStandardMaterial({ color: '#f3e5cc', roughness: 0.88 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: '#7a1919', roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#d9a841',
    roughness: 0.34,
    metalness: 0.52,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#3b1e14', roughness: 0.72 });
  const redClothMat = createFabricMaterial({
    color: '#a81c22',
    roughness: 0.86,
    sheen: 0.35,
    sheenColor: new THREE.Color('#ff8a8a'),
  });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: '#eadbc2', roughness: 0.92 });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = roomH;
  ceilingGroup.add(ceiling);

  const buildWall = (
    group: THREE.Group,
    w: number,
    posX: number,
    posZ: number,
    rotY: number
  ) => {
    const upper = new THREE.Mesh(new THREE.PlaneGeometry(w, roomH), upperWallMat);
    upper.position.set(posX, roomH / 2, posZ);
    upper.rotation.y = rotY;
    upper.receiveShadow = true;
    const lower = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.35), wainscotMat);
    lower.position.set(posX + Math.sin(rotY) * 0.012, 0.675, posZ + Math.cos(rotY) * 0.012);
    lower.rotation.y = rotY;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, 0.05), goldMat);
    trim.position.set(posX + Math.sin(rotY) * 0.02, 1.36, posZ + Math.cos(rotY) * 0.02);
    trim.rotation.y = rotY;
    group.add(upper, lower, trim);
  };

  buildWall(backWallGroup, roomW, 0, -roomD / 2, 0);
  buildWall(frontWallGroup, roomW, 0, roomD / 2, Math.PI);
  buildWall(leftWallGroup, roomD, -roomW / 2, 0, Math.PI / 2);
  buildWall(rightWallGroup, roomD, roomW / 2, 0, -Math.PI / 2);

  // Elevator door on the left wall
  const elevatorSpot = buildElevatorDoorBay(leftWallGroup, roomW, '6/F');

  // Warm Chinese dining hall lighting
  const amb = new THREE.AmbientLight('#ffe8cf', 0.85);
  const hemi = new THREE.HemisphereLight('#fff0d8', '#6b2c1c', 0.55);
  root.add(amb, hemi);
  addIndoorShadowSpotLight(root, '#ffdfad', 2.4, 15, 1.25, [0.4, 3.7, 0.5], [0.4, 0.4, 0.5]);

  // Glowing red Chinese silk lanterns hanging from the ceiling
  const lanternMats: THREE.MeshStandardMaterial[] = [];
  for (const [lx, lz] of [
    [-2.4, -1.2],
    [0.8, -1.2],
    [3.4, -1.2],
    [-1.4, 2.2],
    [2.6, 2.2],
  ]) {
    const lGroup = new THREE.Group();
    lGroup.position.set(lx, roomH - 0.65, lz);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.55, 6), goldMat);
    cord.position.y = 0.38;
    const lMat = new THREE.MeshStandardMaterial({
      color: '#d92626',
      emissive: '#ff4d2e',
      emissiveIntensity: 0.9,
      roughness: 0.45,
    });
    lanternMats.push(lMat);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), lMat);
    body.scale.set(1.12, 0.88, 1.12);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.06, 12), goldMat);
    capTop.position.y = 0.23;
    const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.06, 12), goldMat);
    capBot.position.y = -0.23;
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.22, 8), goldMat);
    tassel.position.y = -0.36;
    lGroup.add(cord, body, capTop, capBot, tassel);
    ceilingGroup.add(lGroup);
  }

  // Grand golden plaque "桂花樓" mounted on the back wall above the wok kitchen
  const plaqueTex = createKeikarouSignTexture();
  const plaqueMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.38, metalness: 0.15 });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 0.1), plaqueMat);
  plaque.position.set(0.7, 3.05, -roomD / 2 + 0.08);
  backWallGroup.add(plaque);

  // Open Chinese Wok Kitchen Counter along back wall
  const counterGroup = new THREE.Group();
  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.98, 0.85), wainscotMat);
  counterBody.position.set(0.7, 0.49, -3.05);
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(6.95, 0.09, 0.96), darkWoodMat);
  counterTop.position.set(0.7, 1.02, -3.05);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  const counterTrim = new THREE.Mesh(new THREE.BoxGeometry(6.84, 0.06, 0.88), goldMat);
  counterTrim.position.set(0.7, 0.94, -3.05);
  counterGroup.add(counterBody, counterTop, counterTrim);

  // Sizzling wok station on the counter
  const wokMat = new THREE.MeshStandardMaterial({ color: '#1f2226', roughness: 0.35, metalness: 0.72 });
  const burnerGlowMat = new THREE.MeshStandardMaterial({
    color: '#ff6a1a',
    emissive: '#ff5500',
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });
  const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.08, 16), burnerGlowMat);
  burner.position.set(0.7, 1.1, -3.05);
  const wokBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 18, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    wokMat
  );
  wokBowl.position.set(0.7, 1.38, -3.05);
  const wokRice = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 14, 10),
    new THREE.MeshStandardMaterial({ color: '#f2c96b', roughness: 0.75 })
  );
  wokRice.position.set(0.7, 1.18, -3.05);
  wokRice.scale.set(1.0, 0.32, 1.0);
  counterGroup.add(burner, wokBowl, wokRice);

  // Bamboo dim sum steamers stacked on the left of the counter
  const bambooMat = new THREE.MeshStandardMaterial({ color: '#d6a96c', roughness: 0.82 });
  for (let tier = 0; tier < 3; tier++) {
    const steamer = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16), bambooMat);
    steamer.position.set(-1.35, 1.13 + tier * 0.125, -3.05);
    steamer.castShadow = true;
    counterGroup.add(steamer);
  }
  const steamerLid = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 16), bambooMat);
  steamerLid.position.set(-1.35, 1.48, -3.05);
  counterGroup.add(steamerLid);

  // Rising fragrant wok steam puffs
  const steamPuffs: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; phase: number }> = [];
  const steamMat = new THREE.MeshBasicMaterial({
    color: '#fff8ec',
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  for (let s = 0; s < 6; s++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), steamMat);
    const bx = s < 4 ? 0.7 + (s - 1.5) * 0.09 : -1.35 + (s - 4.5) * 0.08;
    const by = s < 4 ? 1.32 : 1.54;
    puff.position.set(bx, by, -3.05);
    counterGroup.add(puff);
    steamPuffs.push({ mesh: puff, baseX: bx, baseY: by, phase: s / 6 });
  }

  // Chef step-stool behind the counter so 相葉雅兔 stands tall behind the wok
  const chefStoolY = 0.28;
  const chefStool = new THREE.Mesh(new THREE.BoxGeometry(2.6, chefStoolY, 0.65), darkWoodMat);
  chefStool.position.set(0.7, chefStoolY / 2, -3.96);
  counterGroup.add(chefStool);
  root.add(counterGroup);

  // Helper to build a traditional Chinese round banquet table with fried rice, spring rolls, mapo tofu & tea
  const plateMat = new THREE.MeshStandardMaterial({ color: '#fbf8f0', roughness: 0.28 });
  const friedRiceMat = new THREE.MeshStandardMaterial({ color: '#f2c863', roughness: 0.78 });
  const springRollMat = new THREE.MeshStandardMaterial({ color: '#cf8234', roughness: 0.68 });
  const mapoMat = new THREE.MeshStandardMaterial({ color: '#c4321c', roughness: 0.45 });
  const teapotMat = new THREE.MeshStandardMaterial({ color: '#8c2d23', roughness: 0.35 });

  const buildChineseTable = (tx: number, tz: number) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 0.74, 16), darkWoodMat);
    ped.position.y = 0.37;
    ped.castShadow = true;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.08, 28), redClothMat);
    top.position.y = 0.76;
    top.castShadow = true;
    top.receiveShadow = true;
    const clothDrape = new THREE.Mesh(
      new THREE.CylinderGeometry(1.13, 1.16, 0.24, 28, 1, true),
      redClothMat
    );
    clothDrape.position.y = 0.64;
    const lazySusan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: '#f7f2e6', roughness: 0.22, metalness: 0.08 })
    );
    lazySusan.position.y = 0.82;
    tGroup.add(ped, top, clothDrape, lazySusan);

    // Dish 1: Golden Chiba fried rice mound
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.04, 16), plateMat);
    p1.position.set(-0.22, 0.86, -0.14);
    const rice = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), friedRiceMat);
    rice.position.set(-0.22, 0.9, -0.14);
    rice.scale.set(1.0, 0.55, 1.0);
    tGroup.add(p1, rice);

    // Dish 2: Crispy spring rolls
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.04, 16), plateMat);
    p2.position.set(0.24, 0.86, -0.12);
    for (let r = -1; r <= 1; r++) {
      const roll = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.15, 6, 10), springRollMat);
      roll.rotation.z = Math.PI / 2;
      roll.position.set(0.24, 0.91, -0.12 + r * 0.068);
      tGroup.add(roll);
    }
    tGroup.add(p2);

    // Dish 3: Spicy mapo tofu bowl
    const p3 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.09, 16), plateMat);
    p3.position.set(0.0, 0.885, 0.24);
    const mapo = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16), mapoMat);
    mapo.position.set(0.0, 0.92, 0.24);
    tGroup.add(p3, mapo);

    // Chinese ceramic teapot
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), teapotMat);
    pot.position.set(0.68, 0.9, 0.22);
    pot.scale.set(1.0, 0.85, 1.0);
    tGroup.add(pot);

    // 4 round stools around each table
    for (const [sx, sz] of [
      [0, -1.42],
      [0, 1.42],
      [-1.42, 0],
      [1.42, 0],
    ]) {
      const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.44, 12), darkWoodMat);
      stoolLeg.position.set(sx, 0.22, sz);
      stoolLeg.castShadow = true;
      const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 16), redClothMat);
      stoolTop.position.set(sx, 0.46, sz);
      tGroup.add(stoolLeg, stoolTop);
    }

    root.add(tGroup);
  };

  // Left table (where 王柏然 sits & barks at 相葉雅兔!) and Right table (player & bunny diners)
  buildChineseTable(-1.35, 0.95);
  buildChineseTable(2.75, 0.95);

  // Temporary wok spatula held by 相葉雅兔 while cooking at 6/F 桂花樓
  const spatulaGroup = new THREE.Group();
  const spatulaHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.02, 0.44, 8),
    new THREE.MeshStandardMaterial({ color: '#b57c46', roughness: 0.72 })
  );
  spatulaHandle.position.y = 0.22;
  const spatulaBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.16, 0.016),
    new THREE.MeshStandardMaterial({ color: '#c8d0d8', metalness: 0.75, roughness: 0.28 })
  );
  spatulaBlade.position.set(0, 0.46, 0.02);
  spatulaBlade.rotation.x = 0.35;
  spatulaGroup.add(spatulaHandle, spatulaBlade);
  spatulaGroup.position.set(0.32, 0.88, 0.26);
  spatulaGroup.rotation.set(0.75, -0.2, -0.25);

  // Indoor 王柏然 & 梁敏嬋 couple diners (seated flush on 0.49-high stools: Wang 0.49 - 0.43 = 0.06, Leung 0.49 - 0.36 = 0.13)
  const wangDiner = new FounderWangDoll();
  wangDiner.root.visible = false;
  wangDiner.root.position.set(-1.35, 0.06, 2.37);
  wangDiner.root.rotation.set(0, Math.PI, 0);
  root.add(wangDiner.root);

  const leungDiner = new FounderLeungDoll();
  leungDiner.root.visible = false;
  leungDiner.root.position.set(-2.77, 0.13, 0.95);
  leungDiner.root.rotation.set(0, Math.PI / 2, 0);
  root.add(leungDiner.root);

  let wangDiningActive = false;
  let wangBarkTimer = 2.4;
  let wangBarkIndex = 0;
  let pendingAibaReplyTimer = -1;
  let pendingAibaReplyText = '';
  let pendingLeungReplyTimer = -1;
  let pendingLeungReplyText = '';

  let aibaChefActor: RabbitActor | null = null;
  let aibaChefLineTimer = 3.2;
  let aibaChefLineIndex = 0;

  interface KeikarouDiner {
    actor: RabbitActor;
    lineTimer: number;
    lineIndex: number;
  }
  let activeDiners: KeikarouDiner[] = [];
  const borrowedActors: BorrowedFloorActor[] = [];

  const borrowActor = (actor: RabbitActor) => {
    borrowedActors.push({
      actor,
      pos: actor.doll.root.position.clone(),
      rot: actor.doll.root.rotation.clone(),
      visible: actor.doll.root.visible,
    });
    actor.doll.setSelected(false);
    actor.doll.root.visible = true;
  };

  const releaseBorrowedActors = () => {
    if (aibaChefActor) {
      if (spatulaGroup.parent === aibaChefActor.doll.root) {
        aibaChefActor.doll.root.remove(spatulaGroup);
      }
      aibaChefActor = null;
    }
    for (const saved of borrowedActors) {
      saved.actor.doll.root.position.copy(saved.pos);
      saved.actor.doll.root.rotation.copy(saved.rot);
      saved.actor.doll.root.visible = saved.visible;
      saved.actor.dialogueCloud.hideImmediately(0.2);
    }
    borrowedActors.length = 0;
    activeDiners = [];
    wangDiningActive = false;
    wangDiner.root.visible = false;
    wangDiner.dialogueCloud.hideImmediately(0.2);
    leungDiner.root.visible = false;
    leungDiner.setHeartEyes(false);
    leungDiner.dialogueCloud.hideImmediately(0.2);
    pendingAibaReplyTimer = -1;
    pendingAibaReplyText = '';
    pendingLeungReplyTimer = -1;
    pendingLeungReplyText = '';
  };

  // Keep the left round table strictly for 王柏然 & 梁敏嬋 together; other bunny diners sit at the right table!
  const dinerSeats: Array<{ x: number; z: number; yaw: number }> = [
    { x: 2.75, z: -0.47, yaw: 0 },
    { x: 1.33, z: 0.95, yaw: Math.PI / 2 },
  ];

  const rebuildDiners = (excludeRabbitId: string, rabbits: readonly RabbitActor[]) => {
    const candidates = rabbits.filter(
      (r) =>
        r.doll.config.id !== 'aiba' &&
        r.doll.config.id !== 'haohao' &&
        isActorBorrowableForFloor(r, excludeRabbitId)
    );
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const picked = candidates.slice(0, Math.min(2, dinerSeats.length));
    for (let i = 0; i < picked.length; i++) {
      const actor = picked[i];
      const seat = dinerSeats[i];
      borrowActor(actor);
      actor.doll.root.position.set(seat.x, 0.49 - actor.doll.getSeatedRootOffset(), seat.z);
      actor.doll.root.rotation.set(0, seat.yaw, 0);
      activeDiners.push({
        actor,
        lineTimer: 3.4 + i * 2.8,
        lineIndex: Math.floor(Math.random() * 4),
      });
    }
  };

  const colliders: CircleCollider[] = [
    { x: -1.35, z: 0.95, radius: 1.25 },
    { x: 2.75, z: 0.95, radius: 1.25 },
    { x: -1.8, z: -3.05, radius: 0.72 },
    { x: -0.5, z: -3.05, radius: 0.72 },
    { x: 0.7, z: -3.05, radius: 0.72 },
    { x: 1.9, z: -3.05, radius: 0.72 },
    { x: 3.2, z: -3.05, radius: 0.72 },
  ];

  return {
    root,
    spawnPos: new THREE.Vector3(-roomW / 2 + 1.85, 0, 0.8),
    elevatorSpot,
    dineSpot: new THREE.Vector3(2.75, 0, 3.05),
    dineSeatSurface: new THREE.Vector3(2.75, 0.48, 2.37),
    dineSeatYaw: Math.PI,
    roomHalfW: roomW / 2 - 0.65,
    roomHalfD: roomD / 2 - 0.65,
    colliders,
    onEnter(excludeRabbitId: string, rabbits: readonly RabbitActor[]) {
      releaseBorrowedActors();
      rebuildDiners(excludeRabbitId, rabbits);

      // 相葉雅兔 cooks behind the 6/F 桂花樓 wok counter (whenever player isn't playing as him!)
      const aiba = rabbits.find((r) => r.doll.config.id === 'aiba');
      if (aiba && isActorBorrowableForFloor(aiba, excludeRabbitId)) {
        borrowActor(aiba);
        aiba.doll.root.position.set(0.7, chefStoolY, -3.96);
        aiba.doll.root.rotation.set(0, 0, 0);
        aiba.doll.root.add(spatulaGroup);
        aibaChefActor = aiba;
        aibaChefLineTimer = 2.6;
        aibaChefLineIndex = Math.floor(Math.random() * 4);
      }

      // ~75% chance 王柏然 & 梁敏嬋 are dining together at 6/F 桂花樓, with 王柏然 barking about no carrots!
      wangDiningActive = Math.random() < 0.75;
      wangDiner.root.visible = wangDiningActive;
      leungDiner.root.visible = wangDiningActive;
      leungDiner.setHeartEyes(wangDiningActive && Boolean(aibaChefActor));
      wangBarkTimer = 2.2;
      wangBarkIndex = Math.floor(Math.random() * 4);
      pendingAibaReplyTimer = -1;
      pendingAibaReplyText = '';
      pendingLeungReplyTimer = -1;
      pendingLeungReplyText = '';
    },
    onLeave() {
      releaseBorrowedActors();
    },
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      const entries: LobbyDialogueCloudEntry[] = [];
      if (aibaChefActor) {
        const cfg = aibaChefActor.doll.config;
        entries.push({
          id: cfg.id,
          name: cfg.name,
          furColor: cfg.furColor,
          shirtColor: cfg.bowColor,
          visible: aibaChefActor.doll.root.visible,
          cloud: aibaChefActor.dialogueCloud,
        });
      }
      if (wangDiningActive) {
        entries.push({
          id: 'founderWang',
          name: getLocale() === 'en' ? 'Pak Yin' : '王柏然',
          furColor: '#f3d0b5',
          shirtColor: '#e2a93b',
          visible: wangDiner.root.visible,
          cloud: wangDiner.dialogueCloud,
        });
        entries.push({
          id: 'founderLeung',
          name: getLocale() === 'en' ? 'Man Sim' : '梁敏嬋',
          furColor: '#f5d9c6',
          shirtColor: '#f28fa8',
          visible: leungDiner.root.visible,
          cloud: leungDiner.dialogueCloud,
        });
      }
      for (const diner of activeDiners) {
        const cfg = diner.actor.doll.config;
        entries.push({
          id: cfg.id,
          name: cfg.name,
          furColor: cfg.furColor,
          shirtColor: cfg.shirtColor,
          visible: diner.actor.doll.root.visible,
          cloud: diner.actor.dialogueCloud,
        });
      }
      return entries;
    },
    update(dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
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

      for (let i = 0; i < lanternMats.length; i++) {
        lanternMats[i].emissiveIntensity = 0.88 + Math.sin(elapsed * 2.0 + i * 1.1) * 0.1;
      }
      burnerGlowMat.emissiveIntensity = 1.25 + Math.sin(elapsed * 9.0) * 0.28;

      for (const sp of steamPuffs) {
        const cycle = ((elapsed * 0.55 + sp.phase) % 1 + 1) % 1;
        sp.mesh.position.y = sp.baseY + cycle * 0.65;
        sp.mesh.position.x = sp.baseX + Math.sin(elapsed * 2.4 + sp.phase * 6) * 0.06;
        const sc = Math.sin(cycle * Math.PI) * 1.25;
        sp.mesh.scale.setScalar(Math.max(0.04, sc));
      }

      const loc = getLocale();

      if (aibaChefActor) {
        const swayX = 0.7 + Math.sin(elapsed * 0.85) * 0.45;
        aibaChefActor.doll.root.position.set(swayX, chefStoolY, -3.96);
        aibaChefActor.doll.root.rotation.y = Math.sin(elapsed * 0.85) * 0.16;
        spatulaGroup.rotation.x = 0.75 + Math.sin(elapsed * 7.2) * 0.28;
        aibaChefActor.doll.updateAnimation({
          dt,
          elapsed,
          speed: 0.35,
          maxSpeed: 4.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          cooking: true,
          expression: 'happy',
        });

        if (pendingAibaReplyTimer > 0) {
          pendingAibaReplyTimer -= dt;
          if (pendingAibaReplyTimer <= 0 && pendingAibaReplyText) {
            aibaChefActor.dialogueCloud.showTemporaryLine(pendingAibaReplyText, 4.6);
            pendingAibaReplyText = '';
            aibaChefLineTimer = 6.2 + Math.random() * 2.0;
          }
        } else if (!wangDiningActive) {
          aibaChefLineTimer -= dt;
          if (aibaChefLineTimer <= 0) {
            const pool = FLOOR6_AIBA_CHEF_LINES[loc];
            const text = pool[aibaChefLineIndex % pool.length];
            aibaChefLineIndex = (aibaChefLineIndex + 1) % pool.length;
            aibaChefActor.dialogueCloud.showTemporaryLine(text, 4.6);
            aibaChefLineTimer = 5.8 + Math.random() * 2.4;
          }
        }
        aibaChefActor.dialogueCloud.deferRandomLine(2.5, true);
        aibaChefActor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }

      if (wangDiningActive) {
        wangDiner.update({
          dt,
          elapsed,
          pose: 'diningEat',
        });
        leungDiner.update({
          dt,
          elapsed,
          pose: 'boatSit',
        });
        wangBarkTimer -= dt;
        if (wangBarkTimer <= 0) {
          const trios = FLOOR6_WANG_BARK_TRIOS[loc];
          const [wangLine, aibaReply, leungReply] = trios[wangBarkIndex % trios.length];
          wangBarkIndex = (wangBarkIndex + 1) % trios.length;
          wangDiner.dialogueCloud.showTemporaryLine(wangLine, 4.6);
          if (aibaChefActor) {
            pendingAibaReplyText = aibaReply;
            pendingAibaReplyTimer = 2.2;
            pendingLeungReplyText = leungReply;
            pendingLeungReplyTimer = 4.6;
          } else {
            pendingLeungReplyText = leungReply;
            pendingLeungReplyTimer = 2.4;
          }
          wangBarkTimer = 10.2 + Math.random() * 2.5;
        }
        if (pendingLeungReplyTimer > 0) {
          pendingLeungReplyTimer -= dt;
          if (pendingLeungReplyTimer <= 0 && pendingLeungReplyText) {
            leungDiner.dialogueCloud.showTemporaryLine(pendingLeungReplyText, 4.6);
            pendingLeungReplyText = '';
          }
        }
        wangDiner.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        leungDiner.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }

      for (const diner of activeDiners) {
        diner.actor.doll.updateAnimation({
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
        diner.lineTimer -= dt;
        if (diner.lineTimer <= 0) {
          const pool = FLOOR6_DINER_LINES[loc];
          const maxLines = wangDiningActive ? pool.length : pool.length - 1;
          const text = pool[diner.lineIndex % maxLines];
          diner.lineIndex = (diner.lineIndex + 1) % maxLines;
          diner.actor.dialogueCloud.showTemporaryLine(text, 4.5);
          diner.lineTimer = 6.2 + Math.random() * 2.8;
        }
        diner.actor.dialogueCloud.deferRandomLine(2.5, true);
        diner.actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
      }
    },
  };
}
