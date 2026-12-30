import * as THREE from 'three';
import type { HomeGatheringActivity } from '../i18n/homeGatheringDialogues';
import type { CircleCollider } from './CottageVillage';

export interface GatheringSeatAnchor {
  pos: THREE.Vector3;
  yaw: number;
  standPos: THREE.Vector3;
}

export interface RabbitHomeGatheringStage {
  readonly root: THREE.Group;
  readonly center: THREE.Vector3;
  readonly tryOnModelPos: THREE.Vector3;
  readonly tryOnModelYaw: number;
  setActivity: (activity: HomeGatheringActivity | null) => void;
  getActivity: () => HomeGatheringActivity | null;
  getSeats: (activity?: HomeGatheringActivity | null) => readonly GatheringSeatAnchor[];
  getPlayerSeat: (activity?: HomeGatheringActivity | null) => GatheringSeatAnchor;
  getActiveColliders: () => readonly CircleCollider[];
  triggerBoardGameRoll: (slotIndex: number) => void;
  update: (dt: number, elapsed: number) => void;
}

const CENTER_X = 0;
const CENTER_Z = 0.52;
const CUSHION_SEAT_Y = 0.13;

function createBoardGameTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Soft cream board background
  ctx.fillStyle = '#f6efd8';
  ctx.fillRect(0, 0, size, size);

  // Outer wooden border
  ctx.strokeStyle = '#6c4932';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, size - 18, size - 18);

  // Perimeter colorful Monopoly/Ludo tiles (8x8 perimeter)
  const tile = 58;
  const margin = 18;
  const palette = ['#f07c7c', '#f5c062', '#7ec79a', '#7ab5e3', '#c299e0', '#f49ec4'];

  const drawTile = (x: number, y: number, color: string, label?: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, tile, tile);
    ctx.strokeStyle = '#4f3a2c';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, tile, tile);
    if (label) {
      ctx.fillStyle = '#33251e';
      ctx.font = '800 15px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + tile / 2, y + tile / 2);
    }
  };

  let cIdx = 0;
  const count = 8;
  const span = (size - margin * 2 - tile) / (count - 1);
  for (let i = 0; i < count; i++) {
    const x = margin + i * span;
    drawTile(x, margin, i === 0 ? '#ffe082' : palette[cIdx++ % palette.length], i === 0 ? 'GO!' : undefined);
    drawTile(
      x,
      size - margin - tile,
      i === count - 1 ? '#ffd54f' : palette[cIdx++ % palette.length],
      i === count - 1 ? 'BBQ' : undefined
    );
  }
  for (let i = 1; i < count - 1; i++) {
    const y = margin + i * span;
    drawTile(margin, y, palette[cIdx++ % palette.length], i === 3 ? '?' : undefined);
    drawTile(size - margin - tile, y, palette[cIdx++ % palette.length], i === 4 ? '🥕' : undefined);
  }

  // Center Rabbit Kingdom logo medallion
  ctx.fillStyle = '#fff9ec';
  ctx.beginPath();
  ctx.roundRect(102, 102, size - 204, size - 204, 24);
  ctx.fill();
  ctx.strokeStyle = '#d4a96a';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Cute rabbit silhouette in the center
  ctx.fillStyle = '#e87f93';
  ctx.beginPath();
  ctx.ellipse(size / 2 - 18, size / 2 - 42, 11, 28, -0.18, 0, Math.PI * 2);
  ctx.ellipse(size / 2 + 18, size / 2 - 42, 11, 28, 0.18, 0, Math.PI * 2);
  ctx.arc(size / 2, size / 2 - 4, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4a3529';
  ctx.font = '900 28px "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RABBIT POLY', size / 2, size / 2 + 54);

  // Two mini card zones inside the board
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(126, 130, 74, 48);
  ctx.strokeStyle = '#996622';
  ctx.lineWidth = 3;
  ctx.strokeRect(126, 130, 74, 48);

  ctx.fillStyle = '#8ecae6';
  ctx.fillRect(size - 200, size - 178, 74, 48);
  ctx.strokeStyle = '#2d688a';
  ctx.strokeRect(size - 200, size - 178, 74, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDieFaceTexture(pips: number): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#d7ccb8';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);

  ctx.fillStyle = pips === 1 || pips === 4 ? '#d94848' : '#2c2623';
  const dot = (x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, pips === 1 ? 8 : 5.5, 0, Math.PI * 2);
    ctx.fill();
  };
  const lo = 17;
  const mid = 32;
  const hi = 47;
  if (pips === 1) dot(mid, mid);
  else if (pips === 2) {
    dot(lo, lo);
    dot(hi, hi);
  } else if (pips === 3) {
    dot(lo, lo);
    dot(mid, mid);
    dot(hi, hi);
  } else if (pips === 4) {
    dot(lo, lo);
    dot(hi, lo);
    dot(lo, hi);
    dot(hi, hi);
  } else if (pips === 5) {
    dot(lo, lo);
    dot(hi, lo);
    dot(mid, mid);
    dot(lo, hi);
    dot(hi, hi);
  } else {
    dot(lo, lo);
    dot(hi, lo);
    dot(lo, mid);
    dot(hi, mid);
    dot(lo, hi);
    dot(hi, hi);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let cachedBoardTex: THREE.CanvasTexture | null = null;
let cachedDieMats: THREE.MeshStandardMaterial[] | null = null;

function getSharedBoardTexture(): THREE.CanvasTexture {
  if (!cachedBoardTex) cachedBoardTex = createBoardGameTexture();
  return cachedBoardTex;
}

function getSharedDieMaterials(): THREE.MeshStandardMaterial[] {
  if (!cachedDieMats) {
    cachedDieMats = [1, 6, 2, 5, 3, 4].map(
      (pips) => new THREE.MeshStandardMaterial({ map: createDieFaceTexture(pips), roughness: 0.45 })
    );
  }
  return cachedDieMats;
}

function buildFloorCushion(colorHex: string, pipingHex: string): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.9 });
  const pipMat = new THREE.MeshStandardMaterial({ color: pipingHex, roughness: 0.8 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.14, 16), baseMat);
  body.scale.set(1, 0.85, 1);
  body.position.y = 0.065;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.022, 6, 18), pipMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.09;
  g.add(ring);

  const button = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), pipMat);
  button.scale.set(1, 0.5, 1);
  button.position.y = 0.125;
  g.add(button);
  return g;
}

function makeCircleSeats(cx: number, cz: number, radius: number, anglesDeg: number[]): GatheringSeatAnchor[] {
  return anglesDeg.map((deg) => {
    const rad = (deg * Math.PI) / 180;
    const x = cx + Math.cos(rad) * radius;
    const z = cz + Math.sin(rad) * radius;
    const yaw = Math.atan2(cx - x, cz - z);
    const standR = radius + 0.52;
    return {
      pos: new THREE.Vector3(x, CUSHION_SEAT_Y, z),
      yaw,
      standPos: new THREE.Vector3(cx + Math.cos(rad) * standR, 0, cz + Math.sin(rad) * standR),
    };
  });
}

export function createRabbitHomeGatheringStage(
  accentColor: string,
  roofColor: string
): RabbitHomeGatheringStage {
  const root = new THREE.Group();
  root.visible = false;

  const center = new THREE.Vector3(CENTER_X, 0, CENTER_Z);
  const tryOnModelPos = new THREE.Vector3(0.02, 0, 0.36);
  const tryOnModelYaw = 0.25;

  // 5 circular cushions for table-centered activities (chat, boardgame, snacks)
  // Indices 0..3 for NPCs, index 4 (front-right) reserved cleanly for the player!
  const circleSeats = makeCircleSeats(CENTER_X, CENTER_Z, 1.24, [-132, -48, 172, 8, 84]);

  // 4 semicircle viewing cushions facing the try-on spotlight mat at (0.02, 0, 0.36)
  const tryOnSeatCoords: Array<[number, number]> = [
    [-1.12, 1.38],
    [1.12, 1.38],
    [-0.44, 1.72],
    [0.44, 1.72],
  ];
  const tryOnSeats: GatheringSeatAnchor[] = tryOnSeatCoords.map(([x, z]) => {
    const dx = tryOnModelPos.x - x;
    const dz = tryOnModelPos.z - z;
    const yaw = Math.atan2(dx, dz);
    const len = Math.max(0.001, Math.hypot(dx, dz));
    return {
      pos: new THREE.Vector3(x, CUSHION_SEAT_Y, z),
      yaw,
      standPos: new THREE.Vector3(x - (dx / len) * 0.45, 0, z - (dz / len) * 0.45),
    };
  });

  const cushionColors = [accentColor, '#f4b8c8', '#a8d5ba', '#a9c7ea', '#f7d58b'];

  const woodMat = new THREE.MeshStandardMaterial({ color: '#a87c54', roughness: 0.78 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#6e4d34', roughness: 0.76 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e8c468',
    metalness: 0.58,
    roughness: 0.28,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.38 });

  // =========================================================================
  // 1. CHAT & TEA PARTY GROUP
  // =========================================================================
  const chatGroup = new THREE.Group();
  chatGroup.visible = false;
  root.add(chatGroup);

  const buildRoundLowTable = (parent: THREE.Group, runnerColor: string) => {
    const tbl = new THREE.Group();
    tbl.position.set(CENTER_X, 0, CENTER_Z);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.06, 22), woodMat);
    top.position.y = 0.33;
    top.castShadow = true;
    top.receiveShadow = true;
    tbl.add(top);

    const runner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.012, 18),
      new THREE.MeshStandardMaterial({ color: runnerColor, roughness: 0.9 })
    );
    runner.position.y = 0.366;
    tbl.add(runner);

    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.31, 8), darkWoodMat);
      leg.position.set(Math.cos(ang) * 0.42, 0.155, Math.sin(ang) * 0.42);
      tbl.add(leg);
    }
    parent.add(tbl);
    return tbl;
  };

  const chatTable = buildRoundLowTable(chatGroup, '#fff4e6');

  // Ceramic teapot in center
  const potMat = new THREE.MeshStandardMaterial({ color: '#f29eb0', roughness: 0.32 });
  const potBody = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), potMat);
  potBody.scale.set(1, 0.82, 1);
  potBody.position.set(-0.08, 0.45, -0.04);
  const potLid = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), goldMat);
  potLid.position.set(-0.08, 0.545, -0.04);
  const potSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.11, 8), potMat);
  potSpout.rotation.z = -0.9;
  potSpout.position.set(0.03, 0.47, -0.04);
  chatTable.add(potBody, potLid, potSpout);

  // Macaron / biscuit platter
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 14), ceramicMat);
  plate.position.set(0.18, 0.38, 0.08);
  chatTable.add(plate);
  const macColors = ['#ff9ebb', '#ffe082', '#a8e6cf', '#cdb4db'];
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const mac = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.026, 10),
      new THREE.MeshStandardMaterial({ color: macColors[i], roughness: 0.65 })
    );
    mac.position.set(0.18 + Math.cos(ang) * 0.06, 0.405, 0.08 + Math.sin(ang) * 0.06);
    chatTable.add(mac);
  }

  // 5 teacups along table rim matching the 5 cushions
  const cupColors = ['#ffd6e0', '#d8f3dc', '#cfe8ff', '#fff1c1', '#e7d8ff'];
  circleSeats.forEach((seat, i) => {
    const dx = seat.pos.x - CENTER_X;
    const dz = seat.pos.z - CENTER_Z;
    const len = Math.max(0.01, Math.hypot(dx, dz));
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.01, 10), ceramicMat);
    saucer.position.set((dx / len) * 0.45, 0.372, (dz / len) * 0.45);
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.03, 0.055, 10),
      new THREE.MeshStandardMaterial({ color: cupColors[i % cupColors.length], roughness: 0.38 })
    );
    cup.position.set((dx / len) * 0.45, 0.402, (dz / len) * 0.45);
    chatTable.add(saucer, cup);

    const cushion = buildFloorCushion(cushionColors[i % cushionColors.length], '#fffaf2');
    cushion.position.set(seat.pos.x, 0, seat.pos.z);
    chatGroup.add(cushion);
  });

  // =========================================================================
  // 2. BOARD GAME NIGHT GROUP (with animated rolling 3D dice + hopping meeples!)
  // =========================================================================
  const boardGroup = new THREE.Group();
  boardGroup.visible = false;
  root.add(boardGroup);

  const gameTable = new THREE.Group();
  gameTable.position.set(CENTER_X, 0, CENTER_Z);
  boardGroup.add(gameTable);

  const gTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.98), woodMat);
  gTop.position.y = 0.33;
  gTop.castShadow = true;
  gTop.receiveShadow = true;
  gameTable.add(gTop);
  for (const sx of [-0.54, 0.54]) {
    for (const sz of [-0.39, 0.39]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.31, 8), darkWoodMat);
      leg.position.set(sx, 0.155, sz);
      gameTable.add(leg);
    }
  }

  // Painted Rabbit Kingdom game board on table
  const boardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.022, 0.78),
    new THREE.MeshStandardMaterial({ map: getSharedBoardTexture(), roughness: 0.62 })
  );
  boardMesh.position.set(-0.04, 0.371, 0);
  boardMesh.receiveShadow = true;
  gameTable.add(boardMesh);

  // Stack of colorful Chance/Uno cards beside board
  const cardDeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.06, 0.19),
    new THREE.MeshStandardMaterial({ color: '#e63956', roughness: 0.6 })
  );
  cardDeck.position.set(0.5, 0.39, -0.18);
  cardDeck.rotation.y = 0.18;
  gameTable.add(cardDeck);

  // Small snack bowl beside cards
  const chipBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.075, 0.07, 12),
    new THREE.MeshStandardMaterial({ color: '#5fa8d3', roughness: 0.45 })
  );
  chipBowl.position.set(0.49, 0.395, 0.2);
  const chipMound = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#f3be5c', roughness: 0.85 })
  );
  chipMound.scale.set(1, 0.48, 1);
  chipMound.position.set(0.49, 0.43, 0.2);
  gameTable.add(chipBowl, chipMound);

  // 4 cute rabbit-ear meeples moving along the board perimeter track!
  const trackWaypoints: Array<[number, number]> = [];
  const halfBX = 0.34;
  const halfBZ = 0.31;
  for (let i = 0; i < 6; i++) trackWaypoints.push([-0.04 - halfBX + (i / 6) * (halfBX * 2), -halfBZ]);
  for (let i = 0; i < 6; i++) trackWaypoints.push([-0.04 + halfBX, -halfBZ + (i / 6) * (halfBZ * 2)]);
  for (let i = 0; i < 6; i++) trackWaypoints.push([-0.04 + halfBX - (i / 6) * (halfBX * 2), halfBZ]);
  for (let i = 0; i < 6; i++) trackWaypoints.push([-0.04 - halfBX, halfBZ - (i / 6) * (halfBZ * 2)]);

  const meepleColors = ['#f06c88', '#5bb88b', '#5d9be6', '#f2b749'];
  interface MeepleState {
    group: THREE.Group;
    tileIndex: number;
    hopTimer: number;
  }
  const meeples: MeepleState[] = meepleColors.map((col, idx) => {
    const m = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.075, 10), mat);
    body.position.y = 0.038;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), mat);
    head.position.y = 0.082;
    const earL = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.026, 4, 6), mat);
    earL.position.set(-0.011, 0.112, 0);
    const earR = earL.clone();
    earR.position.x = 0.011;
    m.add(body, head, earL, earR);
    const startTile = (idx * 6) % trackWaypoints.length;
    const [tx, tz] = trackWaypoints[startTile];
    m.position.set(tx, 0.382, tz);
    m.userData.dynamicMatrix = true;
    gameTable.add(m);
    return { group: m, tileIndex: startTile, hopTimer: 0 };
  });

  // Two animated 3D dice on the game board
  const dieGeo = new THREE.BoxGeometry(0.064, 0.064, 0.064);
  const dieMats = getSharedDieMaterials();
  const dice: THREE.Mesh[] = [0, 1].map((i) => {
    const die = new THREE.Mesh(dieGeo, dieMats);
    die.position.set(-0.1 + i * 0.12, 0.415, 0.02);
    die.castShadow = true;
    die.userData.dynamicMatrix = true;
    gameTable.add(die);
    return die;
  });

  let diceRollTimer = 0;
  const diceTargets: Array<{ x: number; z: number; rx: number; ry: number; rz: number }> = [
    { x: -0.1, z: 0.02, rx: 0, ry: 0.4, rz: 0 },
    { x: 0.04, z: -0.04, rx: 0, ry: -0.5, rz: 0 },
  ];

  circleSeats.forEach((seat, i) => {
    const cushion = buildFloorCushion(cushionColors[i % cushionColors.length], '#fffaf2');
    cushion.position.set(seat.pos.x, 0, seat.pos.z);
    boardGroup.add(cushion);
  });

  // =========================================================================
  // 3. TRY-ON FASHION PARTY GROUP (Boutique rack + full-length mirror + rug!)
  // =========================================================================
  const tryOnGroup = new THREE.Group();
  tryOnGroup.visible = false;
  root.add(tryOnGroup);

  // Plush circular spotlight try-on mat in center
  const tryMatOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.65, 0.026, 24),
    new THREE.MeshStandardMaterial({ color: '#f4c2d0', roughness: 0.9 })
  );
  tryMatOuter.position.set(tryOnModelPos.x, 0.014, tryOnModelPos.z);
  const tryMatTrim = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.02, 6, 26), goldMat);
  tryMatTrim.rotation.x = Math.PI / 2;
  tryMatTrim.position.set(tryOnModelPos.x, 0.028, tryOnModelPos.z);
  tryOnGroup.add(tryMatOuter, tryMatTrim);

  // Portable boutique gold clothing rack on left
  const rack = new THREE.Group();
  rack.position.set(-1.12, 0, 0.16);
  rack.rotation.y = 0.46;
  tryOnGroup.add(rack);

  const rackBaseL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.46), goldMat);
  rackBaseL.position.set(-0.52, 0.02, 0);
  const rackBaseR = rackBaseL.clone();
  rackBaseR.position.x = 0.52;
  const rackPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.48, 8), goldMat);
  rackPostL.position.set(-0.52, 0.76, 0);
  const rackPostR = rackPostL.clone();
  rackPostR.position.x = 0.52;
  const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.14, 10), goldMat);
  rackBar.rotation.z = Math.PI / 2;
  rackBar.position.set(0, 1.46, 0);
  const rackShelf = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.34), woodMat);
  rackShelf.position.set(0, 0.14, 0);
  rack.add(rackBaseL, rackBaseR, rackPostL, rackPostR, rackBar, rackShelf);

  // 5 colorful hanging dresses/outfits on the rack
  const dressPalette = ['#e8687c', '#74a9d8', '#f2c15a', '#b388eb', '#63b89a'];
  dressPalette.forEach((hex, idx) => {
    const dx = -0.36 + idx * 0.18;
    const hanger = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 4, 8, Math.PI), goldMat);
    hanger.position.set(dx, 1.38, 0);
    const garment = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.78 })
    );
    garment.scale.set(0.75, 1, 1.15);
    garment.position.set(dx, 1.05, 0);
    garment.castShadow = true;
    rack.add(hanger, garment);
  });

  // Cute boutique hat/shoe boxes on lower rack shelf
  const boxA = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.14, 0.22),
    new THREE.MeshStandardMaterial({ color: '#ffd1dc', roughness: 0.7 })
  );
  boxA.position.set(-0.24, 0.23, 0);
  const boxB = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.12, 0.2),
    new THREE.MeshStandardMaterial({ color: '#d8f3dc', roughness: 0.7 })
  );
  boxB.position.set(0.22, 0.22, 0.02);
  boxB.rotation.y = 0.22;
  rack.add(boxA, boxB);

  // Full-length arched dressing mirror with vanity lights on right
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(1.12, 0, 0.16);
  mirrorGroup.rotation.y = -0.58;
  tryOnGroup.add(mirrorGroup);

  const mFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.62, 0.07), goldMat);
  mFrame.position.set(0, 0.88, 0);
  mFrame.rotation.x = -0.08;
  mFrame.castShadow = true;
  const mGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 1.48),
    new THREE.MeshStandardMaterial({
      color: '#e6f4ff',
      metalness: 0.82,
      roughness: 0.1,
      emissive: '#d6ecff',
      emissiveIntensity: 0.18,
    })
  );
  mGlass.position.set(0, 0.88, 0.039);
  mGlass.rotation.x = -0.08;
  const mLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.38, 0.06), goldMat);
  mLeg.position.set(0, 0.68, -0.26);
  mLeg.rotation.x = 0.26;
  mirrorGroup.add(mFrame, mGlass, mLeg);

  // Warm Hollywood vanity mirror bulbs
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff7d6',
    emissive: '#ffe08a',
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  for (let b = 0; b < 5; b++) {
    const by = 0.28 + b * 0.3;
    for (const bx of [-0.36, 0.36]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), bulbMat);
      bulb.position.set(bx, by, 0.045 - (by - 0.88) * 0.08);
      mirrorGroup.add(bulb);
    }
  }

  // 4 cozy semicircle viewing cushions
  tryOnSeats.forEach((seat, i) => {
    const cushion = buildFloorCushion(cushionColors[i % cushionColors.length], '#fffaf2');
    cushion.position.set(seat.pos.x, 0, seat.pos.z);
    tryOnGroup.add(cushion);
  });

  // =========================================================================
  // 4. DESSERT & SNACKS PARTY GROUP
  // =========================================================================
  const snacksGroup = new THREE.Group();
  snacksGroup.visible = false;
  root.add(snacksGroup);

  const snackTable = buildRoundLowTable(snacksGroup, '#ffe6ec');

  // 2-tier strawberry cream cake in center!
  const cakePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.04, 16), ceramicMat);
  cakePlate.position.set(0, 0.385, 0);
  const cakeTier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: '#fff4f6', roughness: 0.55 })
  );
  cakeTier1.position.set(0, 0.46, 0);
  const cakeIcing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.196, 0.196, 0.032, 16),
    new THREE.MeshStandardMaterial({ color: '#f7a1b5', roughness: 0.48 })
  );
  cakeIcing.position.set(0, 0.525, 0);
  const cakeTier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.09, 14),
    new THREE.MeshStandardMaterial({ color: '#fff7e8', roughness: 0.55 })
  );
  cakeTier2.position.set(0, 0.585, 0);
  const topBerry = new THREE.Mesh(
    new THREE.SphereGeometry(0.036, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#e63956', roughness: 0.4 })
  );
  topBerry.position.set(0, 0.65, 0);
  snackTable.add(cakePlate, cakeTier1, cakeIcing, cakeTier2, topBerry);

  // Ring of cupcakes & juice glasses around the cake
  const frostColors = ['#ffd166', '#95d5b2', '#ffb3c6', '#a2d2ff', '#cdb4db'];
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.3;
    const rx = Math.cos(ang) * 0.41;
    const rz = Math.sin(ang) * 0.41;
    const wrapper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.032, 0.045, 10),
      new THREE.MeshStandardMaterial({ color: '#e6b89c', roughness: 0.8 })
    );
    wrapper.position.set(rx, 0.39, rz);
    const frost = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 10, 8),
      new THREE.MeshStandardMaterial({ color: frostColors[i], roughness: 0.55 })
    );
    frost.scale.set(1, 0.72, 1);
    frost.position.set(rx, 0.425, rz);
    snackTable.add(wrapper, frost);
  }

  // Cheerful party bunting pennants above the snack table
  const buntingColors = [roofColor, '#f4a261', '#e76f51', '#2a9d8f', '#e9c46a', '#f29eb0'];
  const buntingGroup = new THREE.Group();
  buntingGroup.position.set(CENTER_X, 2.72, CENTER_Z);
  for (let i = -3; i <= 3; i++) {
    const t = i / 3;
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.22, 3),
      new THREE.MeshStandardMaterial({
        color: buntingColors[(i + 6) % buntingColors.length],
        roughness: 0.72,
      })
    );
    flag.rotation.x = Math.PI;
    flag.position.set(t * 1.45, -Math.cos(t * 1.2) * 0.22, 0);
    buntingGroup.add(flag);
  }
  snacksGroup.add(buntingGroup);

  circleSeats.forEach((seat, i) => {
    const cushion = buildFloorCushion(cushionColors[i % cushionColors.length], '#fffaf2');
    cushion.position.set(seat.pos.x, 0, seat.pos.z);
    snacksGroup.add(cushion);
  });

  // Colliders per activity so player smoothly walks around the table/rack/mirror
  const tableColliders: CircleCollider[] = [{ x: CENTER_X, z: CENTER_Z, radius: 0.74 }];
  const tryOnColliders: CircleCollider[] = [
    { x: -1.12, z: 0.16, radius: 0.58 },
    { x: 1.12, z: 0.16, radius: 0.48 },
  ];
  const emptyColliders: CircleCollider[] = [];

  let activeActivity: HomeGatheringActivity | null = null;

  return {
    root,
    center,
    tryOnModelPos,
    tryOnModelYaw,
    setActivity(activity: HomeGatheringActivity | null) {
      activeActivity = activity;
      root.visible = activity !== null;
      chatGroup.visible = activity === 'chat';
      boardGroup.visible = activity === 'boardgame';
      tryOnGroup.visible = activity === 'tryOn';
      snacksGroup.visible = activity === 'snacks';
    },
    getActivity() {
      return activeActivity;
    },
    getSeats(activity = activeActivity) {
      return activity === 'tryOn' ? tryOnSeats : circleSeats;
    },
    getPlayerSeat(activity = activeActivity) {
      const list = activity === 'tryOn' ? tryOnSeats : circleSeats;
      return list[list.length - 1];
    },
    getActiveColliders() {
      if (!activeActivity) return emptyColliders;
      return activeActivity === 'tryOn' ? tryOnColliders : tableColliders;
    },
    triggerBoardGameRoll(slotIndex: number) {
      diceRollTimer = 0.85;
      diceTargets.forEach((t, idx) => {
        t.x = -0.14 + idx * 0.16 + (Math.random() - 0.5) * 0.08;
        t.z = (Math.random() - 0.5) * 0.14;
        t.rx = Math.floor(Math.random() * 4) * (Math.PI / 2);
        t.ry = Math.random() * Math.PI * 2;
        t.rz = Math.floor(Math.random() * 4) * (Math.PI / 2);
      });
      const m = meeples[Math.abs(slotIndex) % meeples.length];
      if (m) {
        const steps = 1 + Math.floor(Math.random() * 5);
        m.tileIndex = (m.tileIndex + steps) % trackWaypoints.length;
        m.hopTimer = 0.55;
      }
    },
    update(dt: number, elapsed: number) {
      if (!activeActivity) return;

      if (activeActivity === 'boardgame') {
        if (diceRollTimer > 0) {
          diceRollTimer = Math.max(0, diceRollTimer - dt);
          const progress = 1 - diceRollTimer / 0.85;
          const arc = Math.abs(Math.sin(progress * Math.PI * 2.5)) * (1 - progress) * 0.24;
          dice.forEach((die, idx) => {
            const target = diceTargets[idx];
            die.position.x = THREE.MathUtils.lerp(die.position.x, target.x, Math.min(1, dt * 8));
            die.position.z = THREE.MathUtils.lerp(die.position.z, target.z, Math.min(1, dt * 8));
            die.position.y = 0.415 + arc;
            if (diceRollTimer > 0.08) {
              die.rotation.x += dt * (11 + idx * 3);
              die.rotation.y += dt * (13 - idx * 2);
              die.rotation.z += dt * 9;
            } else {
              die.rotation.set(target.rx, target.ry, target.rz);
            }
          });
        } else {
          dice.forEach((die) => {
            die.position.y = 0.415;
          });
        }

        // Smoothly hop any advancing meeple to its new track tile
        for (const m of meeples) {
          const [tx, tz] = trackWaypoints[m.tileIndex];
          m.group.position.x = THREE.MathUtils.lerp(m.group.position.x, tx, Math.min(1, dt * 7));
          m.group.position.z = THREE.MathUtils.lerp(m.group.position.z, tz, Math.min(1, dt * 7));
          if (m.hopTimer > 0) {
            m.hopTimer = Math.max(0, m.hopTimer - dt);
            const hop = Math.sin((m.hopTimer / 0.55) * Math.PI) * 0.14;
            m.group.position.y = 0.382 + hop;
          } else {
            m.group.position.y = 0.382;
          }
        }
      } else if (activeActivity === 'tryOn') {
        bulbMat.emissiveIntensity = 0.85 + Math.sin(elapsed * 3.2) * 0.18;
      }
    },
  };
}
