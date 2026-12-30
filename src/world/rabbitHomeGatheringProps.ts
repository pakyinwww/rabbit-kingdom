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
  triggerActivityAction: (slotIndex?: number) => void;
  update: (dt: number, elapsed: number) => void;
}

const CENTER_X = 0;
const CENTER_Z = 0.52;
const CUSHION_SEAT_Y = 0.12;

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
let cachedKaraokeTextures: THREE.CanvasTexture[] | null = null;
let cachedMovieTextures: THREE.CanvasTexture[] | null = null;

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

function getSharedKaraokeTextures(): THREE.CanvasTexture[] {
  if (cachedKaraokeTextures) return cachedKaraokeTextures;
  const themes = [
    { bg1: '#2b1055', bg2: '#753a88', accent: '#ff75c3', bar: '#ffd166', title: '★ RABBIT POP ★', sub: '♪ 兔仔王國閃耀星空下 ♪' },
    { bg1: '#3b0a22', bg2: '#a4161a', accent: '#ffbe0b', bar: '#ff5c8a', title: '🔥 CARROT ROCK 🔥', sub: '♫ 極速紅蘿蔔衝刺 ♫' },
    { bg1: '#0b1d51', bg2: '#1d4e89', accent: '#72efdd', bar: '#a2d2ff', title: '🌙 FERRIS BALLAD 🌙', sub: '♪ 摩天輪下的星光 ♪' },
  ];
  cachedKaraokeTextures = themes.map((th) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, th.bg1);
    grad.addColorStop(1, th.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    // Equalizer bars along bottom
    for (let i = 0; i < 16; i++) {
      const bh = 30 + ((i * 37 + 19) % 75);
      ctx.fillStyle = i % 2 === 0 ? th.accent : th.bar;
      ctx.globalAlpha = 0.8;
      ctx.fillRect(24 + i * 29, 300 - bh, 20, bh);
    }
    ctx.globalAlpha = 1;

    // Sparkle stars
    ctx.fillStyle = '#fff9d6';
    for (const [sx, sy, sr] of [[52, 54, 5], [456, 62, 6], [90, 128, 3], [420, 140, 4]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = th.accent;
    ctx.font = '900 34px "Nunito", "Segoe UI", sans-serif';
    ctx.fillText(th.title, 256, 86);

    // Highlighted lyrics pill
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.roundRect(42, 126, 428, 66, 18);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 30px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(th.sub, 256, 160);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
  return cachedKaraokeTextures;
}

function getSharedMovieTextures(): THREE.CanvasTexture[] {
  if (cachedMovieTextures) return cachedMovieTextures;
  const movies = [
    {
      bg1: '#1a1438',
      bg2: '#c94b4b',
      title: 'KUNG-FU BUNNY',
      sub: '🥋 功夫兔俠大戰臭臭怪',
      orb: '#ffd166',
      accent: '#ff6b6b',
    },
    {
      bg1: '#050b24',
      bg2: '#1b3b6f',
      title: 'SPACE CARROT',
      sub: '🚀 星際紅蘿蔔號',
      orb: '#72efdd',
      accent: '#ff9f1c',
    },
    {
      bg1: '#231942',
      bg2: '#be6e9c',
      title: 'FERRIS ROMANCE',
      sub: '🎡 摩天輪之戀',
      orb: '#ffccd5',
      accent: '#ffe5ec',
    },
  ];
  cachedMovieTextures = movies.map((mv, idx) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 300;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 300);
    grad.addColorStop(0, mv.bg1);
    grad.addColorStop(1, mv.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 300);

    // Big cinema moon / spotlight / planet
    ctx.fillStyle = mv.orb;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(256, 134, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Cute bunny silhouette in center of movie frame
    ctx.fillStyle = idx === 2 ? '#4a2545' : '#141122';
    ctx.beginPath();
    ctx.ellipse(242, 114, 11, 30, -0.15, 0, Math.PI * 2);
    ctx.ellipse(270, 114, 11, 30, 0.15, 0, Math.PI * 2);
    ctx.arc(256, 152, 26, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling stars
    ctx.fillStyle = '#ffffff';
    for (let s = 0; s < 14; s++) {
      ctx.beginPath();
      ctx.arc(32 + ((s * 73) % 450), 26 + ((s * 41) % 150), s % 3 === 0 ? 3 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cinema letterbox bars
    ctx.fillStyle = '#090910';
    ctx.fillRect(0, 0, 512, 24);
    ctx.fillRect(0, 276, 512, 24);

    // Movie title banner
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = mv.accent;
    ctx.font = '900 32px "Nunito", "Segoe UI", sans-serif';
    ctx.fillText(mv.title, 256, 212);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(mv.sub, 256, 248);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
  return cachedMovieTextures;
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

  // 4 semicircle viewing cushions facing the try-on spotlight mat / karaoke stage at (0.02, 0, 0.36)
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

  // 5 semicircle cinema cushions facing the home movie screen at (0, 0, -0.48)
  // Indices 0..3 for NPCs, index 4 (front center) reserved cleanly for the player!
  const movieScreenTarget = new THREE.Vector3(0, 0, -0.48);
  const movieSeatCoords: Array<[number, number]> = [
    [-1.24, 1.18],
    [1.24, 1.18],
    [-0.64, 1.56],
    [0.64, 1.56],
    [0.0, 1.72],
  ];
  const movieSeats: GatheringSeatAnchor[] = movieSeatCoords.map(([x, z]) => {
    const dx = movieScreenTarget.x - x;
    const dz = movieScreenTarget.z - z;
    const yaw = Math.atan2(dx, dz);
    const len = Math.max(0.001, Math.hypot(dx, dz));
    return {
      pos: new THREE.Vector3(x, CUSHION_SEAT_Y, z),
      yaw,
      standPos: new THREE.Vector3(x - (dx / len) * 0.48, 0, z - (dz / len) * 0.48),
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

  // =========================================================================
  // 5. HOT POT FEAST GROUP (Steaming Yin-Yang Copper Pot + Ingredients!)
  // =========================================================================
  const hotpotGroup = new THREE.Group();
  hotpotGroup.visible = false;
  root.add(hotpotGroup);

  const hotpotTable = buildRoundLowTable(hotpotGroup, '#f5d4c6');

  // Sleek dark induction cooker + warm glowing ring
  const burnerBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.3, 0.04, 20),
    new THREE.MeshStandardMaterial({ color: '#2b282b', roughness: 0.45 })
  );
  burnerBase.position.y = 0.38;
  const burnerGlowMat = new THREE.MeshStandardMaterial({
    color: '#ff6d3b',
    emissive: '#ff521b',
    emissiveIntensity: 1.1,
    roughness: 0.3,
  });
  const burnerGlow = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 6, 20), burnerGlowMat);
  burnerGlow.rotation.x = Math.PI / 2;
  burnerGlow.position.y = 0.402;
  hotpotTable.add(burnerBase, burnerGlow);

  // Polished copper Yin-Yang hot pot
  const copperMat = new THREE.MeshStandardMaterial({
    color: '#d98a4e',
    metalness: 0.65,
    roughness: 0.32,
  });
  const hotpotVessel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.14, 22), copperMat);
  hotpotVessel.position.y = 0.47;
  hotpotVessel.castShadow = true;
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 8, 22), goldMat);
  potRim.rotation.x = Math.PI / 2;
  potRim.position.y = 0.54;
  hotpotTable.add(hotpotVessel, potRim);
  for (const sx of [-0.26, 0.26]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), goldMat);
    handle.position.set(sx, 0.5, 0);
    handle.rotation.z = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    hotpotTable.add(handle);
  }

  // Yin-Yang broth halves: spicy red mala (left) + creamy tomato-bone broth (right)
  const malaBroth = new THREE.Mesh(
    new THREE.CircleGeometry(0.225, 20, Math.PI / 2, Math.PI),
    new THREE.MeshStandardMaterial({
      color: '#c93824',
      emissive: '#5a1408',
      emissiveIntensity: 0.35,
      roughness: 0.25,
    })
  );
  malaBroth.rotation.x = -Math.PI / 2;
  malaBroth.position.y = 0.532;
  const creamyBroth = new THREE.Mesh(
    new THREE.CircleGeometry(0.225, 20, -Math.PI / 2, Math.PI),
    new THREE.MeshStandardMaterial({
      color: '#f5e2ba',
      emissive: '#4d3a1a',
      emissiveIntensity: 0.22,
      roughness: 0.28,
    })
  );
  creamyBroth.rotation.x = -Math.PI / 2;
  creamyBroth.position.y = 0.532;
  const dividerWall = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.045, 0.44), copperMat);
  dividerWall.position.y = 0.525;
  hotpotTable.add(malaBroth, creamyBroth, dividerWall);

  // Cute floating ingredients inside the pot (corn, tofu, fishballs, chilies)
  const cornMat = new THREE.MeshStandardMaterial({ color: '#f7c948', roughness: 0.6 });
  const tofuMat = new THREE.MeshStandardMaterial({ color: '#fff8e7', roughness: 0.7 });
  const chiliMat = new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.5 });
  const cornSlice = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.016, 10), cornMat);
  cornSlice.position.set(0.09, 0.536, 0.05);
  const tofuCube = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.022, 0.038), tofuMat);
  tofuCube.position.set(0.08, 0.536, -0.07);
  const chiliA = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.032, 4, 6), chiliMat);
  chiliA.rotation.z = Math.PI / 2;
  chiliA.position.set(-0.09, 0.536, 0.04);
  const chiliB = chiliA.clone();
  chiliB.position.set(-0.07, 0.536, -0.08);
  chiliB.rotation.y = 0.9;
  hotpotTable.add(cornSlice, tofuCube, chiliA, chiliB);

  // Surrounding side plates (sliced beef rolls, meatballs, fresh greens, dipping bowls)
  const beefMat = new THREE.MeshStandardMaterial({ color: '#d95d67', roughness: 0.65 });
  const greensMat = new THREE.MeshStandardMaterial({ color: '#58a85c', roughness: 0.78 });
  const ballMat = new THREE.MeshStandardMaterial({ color: '#e6b88a', roughness: 0.6 });
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.2;
    const px = Math.cos(ang) * 0.44;
    const pz = Math.sin(ang) * 0.44;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.022, 14), ceramicMat);
    plate.position.set(px, 0.372, pz);
    hotpotTable.add(plate);
    if (i % 3 === 0) {
      for (let r = -1; r <= 1; r++) {
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.065, 8), beefMat);
        roll.rotation.z = Math.PI / 2;
        roll.rotation.y = ang;
        roll.position.set(px + Math.cos(ang + 1.5) * r * 0.028, 0.396, pz + Math.sin(ang + 1.5) * r * 0.028);
        hotpotTable.add(roll);
      }
    } else if (i % 3 === 1) {
      for (let b = 0; b < 3; b++) {
        const ba = (b / 3) * Math.PI * 2;
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), ballMat);
        ball.position.set(px + Math.cos(ba) * 0.032, 0.398, pz + Math.sin(ba) * 0.032);
        hotpotTable.add(ball);
      }
    } else {
      for (let l = 0; l < 3; l++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), greensMat);
        leaf.scale.set(1.2, 0.35, 0.85);
        leaf.position.set(px + (l - 1) * 0.026, 0.395, pz + (l % 2) * 0.02);
        hotpotTable.add(leaf);
      }
    }
  }

  // Rising animated steam puffs above the simmering pot!
  interface SteamPuff {
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    phase: number;
    ox: number;
    oz: number;
  }
  const hotpotSteamPuffs: SteamPuff[] = [];
  for (let i = 0; i < 7; i++) {
    const sMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.4,
      roughness: 1,
      depthWrite: false,
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), sMat);
    puff.userData.dynamicMatrix = true;
    hotpotTable.add(puff);
    hotpotSteamPuffs.push({
      mesh: puff,
      mat: sMat,
      phase: i / 7,
      ox: Math.cos(i * 2.1) * 0.11,
      oz: Math.sin(i * 2.1) * 0.11,
    });
  }
  let hotpotSplashTimer = 0;

  circleSeats.forEach((seat, i) => {
    const cushion = buildFloorCushion(cushionColors[i % cushionColors.length], '#fffaf2');
    cushion.position.set(seat.pos.x, 0, seat.pos.z);
    hotpotGroup.add(cushion);
  });

  // =========================================================================
  // 6. MAHJONG NIGHT GROUP (Emerald Felt Square Table + Tile Walls + Discard!)
  // =========================================================================
  const mahjongGroup = new THREE.Group();
  mahjongGroup.visible = false;
  root.add(mahjongGroup);

  const mjTable = new THREE.Group();
  mjTable.position.set(CENTER_X, 0, CENTER_Z);
  mahjongGroup.add(mjTable);

  const mjFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.065, 1.18), darkWoodMat);
  mjFrame.position.y = 0.33;
  mjFrame.castShadow = true;
  mjFrame.receiveShadow = true;
  const mjFelt = new THREE.Mesh(
    new THREE.BoxGeometry(1.04, 0.02, 1.04),
    new THREE.MeshStandardMaterial({ color: '#1d6f49', roughness: 0.92 })
  );
  mjFelt.position.y = 0.362;
  mjFelt.receiveShadow = true;
  mjTable.add(mjFrame, mjFelt);

  for (const sx of [-0.48, 0.48]) {
    for (const sz of [-0.48, 0.48]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.31, 0.065), darkWoodMat);
      leg.position.set(sx, 0.155, sz);
      mjTable.add(leg);
    }
  }

  const tileIvoryMat = new THREE.MeshStandardMaterial({ color: '#fffbf0', roughness: 0.38 });
  const tileJadeMat = new THREE.MeshStandardMaterial({ color: '#2b9360', roughness: 0.42 });

  // 4 standing player hands & tile walls around all 4 edges of the felt!
  for (let side = 0; side < 4; side++) {
    const sideGroup = new THREE.Group();
    sideGroup.rotation.y = (side * Math.PI) / 2;
    for (let t = -5; t <= 5; t++) {
      const tx = t * 0.056;
      const tileBack = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.058, 0.014), tileJadeMat);
      tileBack.position.set(tx, 0.402, 0.445);
      const tileFace = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.058, 0.016), tileIvoryMat);
      tileFace.position.set(tx, 0.402, 0.431);
      sideGroup.add(tileBack, tileFace);
    }
    // Neat wall stack slightly inward
    const wallBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.036, 0.052), tileJadeMat);
    wallBar.position.set(0, 0.39, 0.31);
    const wallBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.018, 0.052), tileIvoryMat);
    wallBase.position.set(0, 0.378, 0.31);
    sideGroup.add(wallBar, wallBase);
    mjTable.add(sideGroup);
  }

  // Center discarded tiles pile + tiny red-gold wind marker
  const discardCoords: Array<[number, number]> = [
    [-0.14, -0.1], [-0.07, -0.1], [0, -0.1], [0.07, -0.1], [0.14, -0.1],
    [-0.14, -0.02], [-0.07, -0.02], [0, -0.02], [0.07, -0.02],
    [-0.12, 0.08], [-0.04, 0.08], [0.04, 0.08], [0.12, 0.08],
  ];
  for (const [dx, dz] of discardCoords) {
    const dtile = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.022, 0.066), tileIvoryMat);
    dtile.position.set(dx, 0.383, dz);
    dtile.rotation.y = (dx + dz) * 0.4;
    mjTable.add(dtile);
  }

  // Animated tile that arcs and slams down when a bunny plays a tile!
  const activeMjTile = new THREE.Group();
  const activeMjTop = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.018, 0.072), tileIvoryMat);
  const activeMjBot = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.012, 0.072), tileJadeMat);
  activeMjBot.position.y = -0.012;
  activeMjTile.add(activeMjTop, activeMjBot);
  activeMjTile.position.set(0.06, 0.39, 0.02);
  activeMjTile.userData.dynamicMatrix = true;
  mjTable.add(activeMjTile);

  let mjPlayTimer = 0;
  const mjStartPos = new THREE.Vector3(0, 0.42, 0.4);
  const mjTargetPos = new THREE.Vector3(0.06, 0.39, 0.02);

  circleSeats.forEach((seat, i) => {
    const cushion = buildFloorCushion(cushionColors[i % cushionColors.length], '#fffaf2');
    cushion.position.set(seat.pos.x, 0, seat.pos.z);
    mahjongGroup.add(cushion);
  });

  // =========================================================================
  // 7. HOME KARAOKE PARTY GROUP (TV Screen + Mic Stand + Disco Ball + Speakers!)
  // =========================================================================
  const karaokeGroup = new THREE.Group();
  karaokeGroup.visible = false;
  root.add(karaokeGroup);

  const karaokeTextures = getSharedKaraokeTextures();
  let karaokeSongIdx = 0;
  let karaokeBurstTimer = 0;

  // Starlight singer spotlight mat at tryOnModelPos
  const kMatOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.64, 0.67, 0.026, 24),
    new THREE.MeshStandardMaterial({ color: '#4c1d95', roughness: 0.78 })
  );
  kMatOuter.position.set(tryOnModelPos.x, 0.014, tryOnModelPos.z);
  const kMatRimMat = new THREE.MeshStandardMaterial({
    color: '#e879f9',
    emissive: '#d946ef',
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const kMatRim = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.024, 6, 26), kMatRimMat);
  kMatRim.rotation.x = Math.PI / 2;
  kMatRim.position.set(tryOnModelPos.x, 0.03, tryOnModelPos.z);
  karaokeGroup.add(kMatOuter, kMatRim);

  // Retro silver standing microphone right in front of the singer
  const micStand = new THREE.Group();
  micStand.position.set(tryOnModelPos.x, 0, tryOnModelPos.z + 0.34);
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    metalness: 0.82,
    roughness: 0.2,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.5 });
  const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.035, 14), darkMetalMat);
  micBase.position.y = 0.018;
  const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.92, 8), chromeMat);
  micPole.position.y = 0.48;
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), chromeMat);
  micHead.scale.set(0.85, 1.25, 0.85);
  micHead.position.set(0, 0.98, -0.02);
  micHead.rotation.x = -0.35;
  micStand.add(micBase, micPole, micHead);
  karaokeGroup.add(micStand);

  // Portable Karaoke TV Monitor on stand behind singer at (0, 0, -0.45)
  const kTvGroup = new THREE.Group();
  kTvGroup.position.set(0, 0, -0.45);
  const kStandBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.36), darkMetalMat);
  kStandBase.position.y = 0.025;
  const kStandPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.95, 10), darkMetalMat);
  kStandPost.position.y = 0.5;
  const kTvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.84, 0.08), darkMetalMat);
  kTvFrame.position.y = 1.26;
  kTvFrame.castShadow = true;
  const karaokeScreenMat = new THREE.MeshStandardMaterial({
    map: karaokeTextures[0],
    emissive: '#ffffff',
    emissiveMap: karaokeTextures[0],
    emissiveIntensity: 0.65,
    roughness: 0.25,
  });
  const kTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.74), karaokeScreenMat);
  kTvScreen.position.set(0, 1.26, 0.044);
  kTvGroup.add(kStandBase, kStandPost, kTvFrame, kTvScreen);
  karaokeGroup.add(kTvGroup);

  // Twin mini speakers with glowing woofer rings
  const speakerRingMats: THREE.MeshStandardMaterial[] = [];
  for (const sx of [-0.82, 0.82]) {
    const spk = new THREE.Group();
    spk.position.set(sx, 0, -0.38);
    spk.rotation.y = sx < 0 ? 0.25 : -0.25;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 0.26), darkMetalMat);
    box.position.y = 0.31;
    box.castShadow = true;
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#f472b6',
      emissive: '#ec4899',
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });
    speakerRingMats.push(ringMat);
    const woofer = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.016, 8, 18), ringMat);
    woofer.position.set(0, 0.24, 0.135);
    const tweeter = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 14), ringMat);
    tweeter.position.set(0, 0.46, 0.135);
    spk.add(box, woofer, tweeter);
    karaokeGroup.add(spk);
  }

  // Hanging spinning disco ball overhead!
  const discoPivot = new THREE.Group();
  discoPivot.position.set(0, 2.74, 0.42);
  discoPivot.userData.dynamicMatrix = true;
  const discoCord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.55, 6), chromeMat);
  discoCord.position.y = 0.32;
  const discoSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.2, 1),
    new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      metalness: 0.92,
      roughness: 0.12,
      emissive: '#c084fc',
      emissiveIntensity: 0.32,
      flatShading: true,
    })
  );
  discoPivot.add(discoCord, discoSphere);
  karaokeGroup.add(discoPivot);

  // Floating glowing musical note orbs rising around the karaoke stage
  const noteColors = ['#f472b6', '#facc15', '#38bdf8', '#a855f7', '#4ade80'];
  const karaokeNotes: Array<{ mesh: THREE.Mesh; phase: number; radius: number }> = [];
  for (let i = 0; i < 5; i++) {
    const noteMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.055, 0),
      new THREE.MeshStandardMaterial({
        color: noteColors[i],
        emissive: noteColors[i],
        emissiveIntensity: 0.9,
        roughness: 0.25,
      })
    );
    noteMesh.userData.dynamicMatrix = true;
    karaokeGroup.add(noteMesh);
    karaokeNotes.push({ mesh: noteMesh, phase: i / 5, radius: 0.42 + (i % 2) * 0.18 });
  }

  tryOnSeats.forEach((seat, i) => {
    const cushion = buildFloorCushion(cushionColors[i % cushionColors.length], '#fffaf2');
    cushion.position.set(seat.pos.x, 0, seat.pos.z);
    karaokeGroup.add(cushion);
  });

  // =========================================================================
  // 8. HOME CINEMA MOVIE NIGHT GROUP (Pull-Up Screen + Projector Beam + Popcorn!)
  // =========================================================================
  const movieGroup = new THREE.Group();
  movieGroup.visible = false;
  root.add(movieGroup);

  const movieTextures = getSharedMovieTextures();
  let movieChannelIdx = 0;

  // Portable pull-up cinema screen at (0, 0, -0.48)
  const cinemaFrame = new THREE.Group();
  cinemaFrame.position.set(0, 0, -0.48);
  const cBarBot = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 0.12), darkMetalMat);
  cBarBot.position.y = 0.56;
  const cBarTop = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.08), darkMetalMat);
  cBarTop.position.y = 1.72;
  for (const lx of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.58, 8), darkMetalMat);
    leg.position.set(lx, 0.29, 0);
    cinemaFrame.add(leg);
  }
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.12, 0.04), darkMetalMat);
  cBack.position.y = 1.14;
  cBack.castShadow = true;
  const movieScreenMat = new THREE.MeshStandardMaterial({
    map: movieTextures[0],
    emissive: '#ffffff',
    emissiveMap: movieTextures[0],
    emissiveIntensity: 0.78,
    roughness: 0.25,
  });
  const cScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.04), movieScreenMat);
  cScreen.position.set(0, 1.14, 0.024);
  cinemaFrame.add(cBarBot, cBarTop, cBack, cScreen);
  movieGroup.add(cinemaFrame);

  // Low projector & popcorn stool at (0, 0, 0.66)
  const projStool = new THREE.Group();
  projStool.position.set(0, 0, 0.66);
  const pTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.44), woodMat);
  pTop.position.y = 0.34;
  pTop.castShadow = true;
  for (const sx of [-0.3, 0.3]) {
    for (const sz of [-0.15, 0.15]) {
      const pLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.33, 8), darkWoodMat);
      pLeg.position.set(sx, 0.165, sz);
      projStool.add(pLeg);
    }
  }
  // Mini projector facing -Z toward screen
  const projBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.11, 0.2),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 })
  );
  projBody.position.set(-0.14, 0.42, -0.02);
  const projLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.04, 0.04, 12),
    new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#bae6fd',
      emissiveIntensity: 1.2,
      roughness: 0.15,
    })
  );
  projLens.rotation.x = Math.PI / 2;
  projLens.position.set(-0.14, 0.42, -0.13);
  // Soft translucent projector light beam cone reaching toward the cinema screen!
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#dbeafe',
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const projBeam = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.05, 16, 1, true), beamMat);
  projBeam.position.set(-0.07, 0.75, -0.62);
  projBeam.rotation.x = -Math.PI / 2 + 0.56;
  projStool.add(pTop, projBody, projLens, projBeam);

  // Big striped cinema popcorn bucket + overflowing fluffy kernels!
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.09, 0.19, 14),
    new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.6 })
  );
  bucket.position.set(0.17, 0.46, 0.02);
  const bucketBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.114, 0.104, 0.07, 14),
    new THREE.MeshStandardMaterial({ color: '#fffaf2', roughness: 0.6 })
  );
  bucketBand.position.set(0.17, 0.46, 0.02);
  const popMat = new THREE.MeshStandardMaterial({ color: '#fef08a', roughness: 0.8 });
  for (let p = 0; p < 7; p++) {
    const pa = (p / 7) * Math.PI * 2;
    const kernel = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 7), popMat);
    kernel.position.set(
      0.17 + Math.cos(pa) * (p === 0 ? 0 : 0.055),
      0.565 + (p === 0 ? 0.025 : 0),
      0.02 + Math.sin(pa) * (p === 0 ? 0 : 0.055)
    );
    projStool.add(kernel);
  }
  projStool.add(bucket, bucketBand);
  movieGroup.add(projStool);

  movieSeats.forEach((seat, i) => {
    const cushion = buildFloorCushion(cushionColors[i % cushionColors.length], '#fffaf2');
    cushion.position.set(seat.pos.x, 0, seat.pos.z);
    movieGroup.add(cushion);
  });

  // Colliders per activity so player smoothly walks around the table/rack/mirror/screen
  const tableColliders: CircleCollider[] = [{ x: CENTER_X, z: CENTER_Z, radius: 0.74 }];
  const tryOnColliders: CircleCollider[] = [
    { x: -1.12, z: 0.16, radius: 0.58 },
    { x: 1.12, z: 0.16, radius: 0.48 },
  ];
  const karaokeColliders: CircleCollider[] = [
    { x: 0, z: -0.45, radius: 0.62 },
    { x: -0.82, z: -0.38, radius: 0.28 },
    { x: 0.82, z: -0.38, radius: 0.28 },
  ];
  const movieColliders: CircleCollider[] = [
    { x: 0, z: -0.48, radius: 0.64 },
    { x: 0, z: 0.66, radius: 0.42 },
  ];
  const emptyColliders: CircleCollider[] = [];

  let activeActivity: HomeGatheringActivity | null = null;

  const triggerBoardGameRollImpl = (slotIndex: number) => {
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
  };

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
      hotpotGroup.visible = activity === 'hotpot';
      mahjongGroup.visible = activity === 'mahjong';
      karaokeGroup.visible = activity === 'karaoke';
      movieGroup.visible = activity === 'movie';
    },
    getActivity() {
      return activeActivity;
    },
    getSeats(activity = activeActivity) {
      if (activity === 'tryOn' || activity === 'karaoke') return tryOnSeats;
      if (activity === 'movie') return movieSeats;
      return circleSeats;
    },
    getPlayerSeat(activity = activeActivity) {
      const list =
        activity === 'tryOn' || activity === 'karaoke'
          ? tryOnSeats
          : activity === 'movie'
            ? movieSeats
            : circleSeats;
      return list[list.length - 1];
    },
    getActiveColliders() {
      if (!activeActivity) return emptyColliders;
      if (activeActivity === 'tryOn') return tryOnColliders;
      if (activeActivity === 'karaoke') return karaokeColliders;
      if (activeActivity === 'movie') return movieColliders;
      return tableColliders;
    },
    triggerBoardGameRoll: triggerBoardGameRollImpl,
    triggerActivityAction(slotIndex = 0) {
      if (activeActivity === 'boardgame') {
        triggerBoardGameRollImpl(slotIndex);
      } else if (activeActivity === 'hotpot') {
        hotpotSplashTimer = 1.1;
      } else if (activeActivity === 'mahjong') {
        mjPlayTimer = 0.62;
        const sideAng = ((Math.abs(slotIndex) % 4) * Math.PI) / 2;
        mjStartPos.set(Math.sin(sideAng) * 0.42, 0.46, Math.cos(sideAng) * 0.42);
        mjTargetPos.set((Math.random() - 0.5) * 0.28, 0.39, (Math.random() - 0.5) * 0.24);
      } else if (activeActivity === 'karaoke') {
        karaokeSongIdx = (karaokeSongIdx + 1) % karaokeTextures.length;
        karaokeScreenMat.map = karaokeTextures[karaokeSongIdx];
        karaokeScreenMat.emissiveMap = karaokeTextures[karaokeSongIdx];
        karaokeScreenMat.needsUpdate = true;
        karaokeBurstTimer = 1.3;
      } else if (activeActivity === 'movie') {
        movieChannelIdx = (movieChannelIdx + 1) % movieTextures.length;
        movieScreenMat.map = movieTextures[movieChannelIdx];
        movieScreenMat.emissiveMap = movieTextures[movieChannelIdx];
        movieScreenMat.needsUpdate = true;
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
      } else if (activeActivity === 'hotpot') {
        if (hotpotSplashTimer > 0) hotpotSplashTimer = Math.max(0, hotpotSplashTimer - dt);
        const boost = hotpotSplashTimer > 0 ? 1 + (hotpotSplashTimer / 1.1) * 0.9 : 1;
        burnerGlowMat.emissiveIntensity = (0.95 + Math.sin(elapsed * 4.5) * 0.22) * boost;
        for (const sp of hotpotSteamPuffs) {
          const cycle = (elapsed * 0.48 * boost + sp.phase) % 1;
          sp.mesh.position.set(
            sp.ox + Math.sin(elapsed * 2.2 + sp.phase * 6) * 0.055,
            0.57 + cycle * 0.68,
            sp.oz + Math.cos(elapsed * 1.9 + sp.phase * 5) * 0.055
          );
          const sc = (0.55 + cycle * 1.15) * (hotpotSplashTimer > 0 ? 1.25 : 1);
          sp.mesh.scale.setScalar(sc);
          sp.mat.opacity = Math.sin(cycle * Math.PI) * (hotpotSplashTimer > 0 ? 0.56 : 0.36);
        }
      } else if (activeActivity === 'mahjong') {
        if (mjPlayTimer > 0) {
          mjPlayTimer = Math.max(0, mjPlayTimer - dt);
          const p = 1 - mjPlayTimer / 0.62;
          activeMjTile.position.lerpVectors(mjStartPos, mjTargetPos, p);
          activeMjTile.position.y += Math.sin(p * Math.PI) * 0.18;
          activeMjTile.rotation.y = p * Math.PI * 1.5;
        } else {
          activeMjTile.position.copy(mjTargetPos);
        }
      } else if (activeActivity === 'karaoke') {
        if (karaokeBurstTimer > 0) karaokeBurstTimer = Math.max(0, karaokeBurstTimer - dt);
        const burst = karaokeBurstTimer > 0 ? 1.6 : 1.0;
        discoPivot.rotation.y += dt * 1.35 * burst;
        const pulse = 0.75 + Math.abs(Math.sin(elapsed * 5.2)) * 0.55 * burst;
        kMatRimMat.emissiveIntensity = pulse;
        for (const rm of speakerRingMats) {
          rm.emissiveIntensity = pulse;
        }
        for (const n of karaokeNotes) {
          const cyc = (elapsed * 0.42 * burst + n.phase) % 1;
          const ang = elapsed * 1.6 + n.phase * Math.PI * 2;
          n.mesh.position.set(
            tryOnModelPos.x + Math.cos(ang) * n.radius,
            0.55 + cyc * 1.55,
            tryOnModelPos.z + Math.sin(ang) * n.radius
          );
          n.mesh.rotation.y = elapsed * 2.8 + n.phase * 4;
          const sc = Math.sin(cyc * Math.PI) * (karaokeBurstTimer > 0 ? 1.35 : 0.95);
          n.mesh.scale.setScalar(Math.max(0.001, sc));
        }
      } else if (activeActivity === 'movie') {
        const flicker = 0.74 + Math.sin(elapsed * 7.5) * 0.06 + Math.sin(elapsed * 19.3) * 0.03;
        movieScreenMat.emissiveIntensity = flicker;
        beamMat.opacity = 0.11 + Math.sin(elapsed * 7.5) * 0.025;
      }
    },
  };
}
