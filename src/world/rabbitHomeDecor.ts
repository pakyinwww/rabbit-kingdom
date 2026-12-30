import * as THREE from 'three';
import { createFabricMaterial } from '../config/performance';
import type { RabbitHomeSpec } from './rabbitHomesData';
import type { SleepBlanketStyle } from '../textures/bedBlanketTextures';
import { getBedDuvetTexture } from '../textures/bedBlanketTextures';

export interface RabbitHomeMaterialPalette {
  wallMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
  roofTintMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  darkWoodMat: THREE.MeshStandardMaterial;
  darkMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  sheetMat: THREE.MeshStandardMaterial;
  bedFabricMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
}

export function createRoomPalette(
  spec: RabbitHomeSpec,
  bedBlanketStyle: SleepBlanketStyle
): RabbitHomeMaterialPalette {
  return {
    wallMat: new THREE.MeshStandardMaterial({ color: spec.interiorWallColor, roughness: 0.9 }),
    trimMat: new THREE.MeshStandardMaterial({ color: spec.trimColor, roughness: 0.78 }),
    accentMat: new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.76 }),
    roofTintMat: new THREE.MeshStandardMaterial({ color: spec.roofColor, roughness: 0.76 }),
    woodMat: new THREE.MeshStandardMaterial({ color: '#9c714d', roughness: 0.78 }),
    darkWoodMat: new THREE.MeshStandardMaterial({ color: '#5c3d28', roughness: 0.72 }),
    darkMat: new THREE.MeshStandardMaterial({ color: '#242329', roughness: 0.52 }),
    goldMat: new THREE.MeshStandardMaterial({
      color: '#e8c468',
      metalness: 0.58,
      roughness: 0.28,
    }),
    chromeMat: new THREE.MeshStandardMaterial({
      color: '#cfd5de',
      metalness: 0.72,
      roughness: 0.24,
    }),
    sheetMat: createFabricMaterial({ color: '#fffaf4', roughness: 0.92 }),
    bedFabricMat: createFabricMaterial({
      map: getBedDuvetTexture(bedBlanketStyle),
      roughness: 0.88,
      sheen: 0.35,
      sheenColor: new THREE.Color('#ffffff'),
    }),
    glassMat: new THREE.MeshStandardMaterial({
      color: '#eef8ff',
      transparent: true,
      opacity: 0.38,
      roughness: 0.12,
      metalness: 0.15,
    }),
  };
}

/**
 * Helper to create a detailed 4-legged table/desk surface with beveled trim & optional drawers.
 */
export function buildDetailedTable(options: {
  width: number;
  height: number;
  depth: number;
  topMat: THREE.Material;
  frameMat: THREE.Material;
  knobMat: THREE.Material;
  drawers?: number;
  legRadiusTop?: number;
  legRadiusBot?: number;
  lowerShelf?: boolean;
  splayed?: boolean;
}): THREE.Group {
  const {
    width,
    height,
    depth,
    topMat,
    frameMat,
    knobMat,
    drawers = 0,
    legRadiusTop = 0.038,
    legRadiusBot = 0.026,
    lowerShelf = false,
    splayed = false,
  } = options;

  const g = new THREE.Group();
  const topThick = 0.065;
  const apronH = drawers > 0 ? 0.16 : 0.085;

  // Tabletop with subtle recessed lip
  const top = new THREE.Mesh(new THREE.BoxGeometry(width, topThick, depth), topMat);
  top.position.y = height - topThick / 2;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const lip = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.06, 0.025, depth - 0.06),
    frameMat
  );
  lip.position.y = height - topThick - 0.012;
  g.add(lip);

  // Under-table apron / drawer box
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.12, apronH, depth - 0.12),
    frameMat
  );
  apron.position.y = height - topThick - apronH / 2 - 0.01;
  apron.castShadow = true;
  g.add(apron);

  // Front drawer faces & brass/ceramic pulls (+Z facing front)
  if (drawers > 0) {
    const innerW = width - 0.22;
    const gap = 0.04;
    const dW = (innerW - gap * (drawers - 1)) / drawers;
    const dH = apronH - 0.04;
    for (let i = 0; i < drawers; i++) {
      const dx = -innerW / 2 + dW / 2 + i * (dW + gap);
      const dy = height - topThick - apronH / 2 - 0.01;
      const face = new THREE.Mesh(new THREE.BoxGeometry(dW, dH, 0.024), topMat);
      face.position.set(dx, dy, (depth - 0.12) / 2 + 0.01);
      g.add(face);

      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), knobMat);
      knob.position.set(dx, dy, (depth - 0.12) / 2 + 0.032);
      g.add(knob);
    }
  }

  // Four tapered legs with brass foot ferrules
  const legH = height - topThick - 0.02;
  const legGeo = new THREE.CylinderGeometry(legRadiusTop, legRadiusBot, legH, 10);
  const footGeo = new THREE.CylinderGeometry(legRadiusBot + 0.004, legRadiusBot + 0.002, 0.045, 10);
  const lxOff = width / 2 - 0.1;
  const lzOff = depth / 2 - 0.1;

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, frameMat);
      leg.position.set(sx * lxOff, legH / 2, sz * lzOff);
      if (splayed) {
        leg.rotation.z = sx * 0.08;
        leg.rotation.x = -sz * 0.07;
      }
      leg.castShadow = true;
      g.add(leg);

      const foot = new THREE.Mesh(footGeo, knobMat);
      foot.position.set(
        sx * (lxOff + (splayed ? 0.025 : 0)),
        0.022,
        sz * (lzOff + (splayed ? 0.022 : 0))
      );
      g.add(foot);
    }
  }

  if (lowerShelf) {
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.22, 0.035, depth - 0.22),
      frameMat
    );
    shelf.position.y = Math.max(0.14, height * 0.24);
    shelf.receiveShadow = true;
    g.add(shelf);
  }

  return g;
}

/**
 * Helper to create a detailed upholstered stool or café chair with legs & optional backrest.
 */
export function buildDetailedStool(options: {
  seatRadius: number;
  seatHeight: number;
  cushionMat: THREE.Material;
  legMat: THREE.Material;
  trimMat?: THREE.Material;
  withBackrest?: boolean;
  squareSeat?: boolean;
}): THREE.Group {
  const {
    seatRadius,
    seatHeight,
    cushionMat,
    legMat,
    trimMat,
    withBackrest = false,
    squareSeat = false,
  } = options;

  const g = new THREE.Group();
  const cushionThick = 0.095;
  const legH = seatHeight - cushionThick;

  // Seat cushion + piped edge ring
  if (squareSeat) {
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(seatRadius * 1.9, cushionThick, seatRadius * 1.8),
      cushionMat
    );
    seat.position.y = seatHeight - cushionThick / 2;
    seat.castShadow = true;
    seat.receiveShadow = true;
    g.add(seat);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(seatRadius * 1.94, 0.04, seatRadius * 1.84),
      legMat
    );
    frame.position.y = legH + 0.01;
    g.add(frame);
  } else {
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(seatRadius, seatRadius * 0.96, cushionThick, 18),
      cushionMat
    );
    seat.position.y = seatHeight - cushionThick / 2;
    seat.castShadow = true;
    seat.receiveShadow = true;
    g.add(seat);

    if (trimMat) {
      const piping = new THREE.Mesh(
        new THREE.TorusGeometry(seatRadius * 0.99, 0.014, 8, 22),
        trimMat
      );
      piping.rotation.x = Math.PI / 2;
      piping.position.y = seatHeight - 0.012;
      g.add(piping);
    }

    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(seatRadius * 0.88, seatRadius * 0.86, 0.04, 16),
      legMat
    );
    apron.position.y = legH + 0.005;
    g.add(apron);
  }

  // 4 slightly splayed legs + stabilizing footrest ring/crossbar
  const legGeo = new THREE.CylinderGeometry(0.024, 0.018, legH + 0.02, 8);
  const offset = seatRadius * 0.64;
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lx = Math.cos(ang) * offset;
    const lz = Math.sin(ang) * offset;
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, legH / 2, lz);
    leg.rotation.z = Math.cos(ang) * 0.09;
    leg.rotation.x = -Math.sin(ang) * 0.09;
    leg.castShadow = true;
    g.add(leg);
  }

  if (legH > 0.22) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(offset * 0.92, 0.012, 6, 18),
      trimMat ?? legMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = legH * 0.34;
    g.add(ring);
  }

  if (withBackrest) {
    // Backrest sits on +Z side (so sitting facing -Z puts the backrest behind the bunny)
    const backZ = seatRadius * 0.82;
    for (const sx of [-seatRadius * 0.56, seatRadius * 0.56]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.024, 0.54, 8),
        legMat
      );
      post.position.set(sx, seatHeight + 0.25, backZ);
      post.rotation.x = 0.08;
      g.add(post);
    }
    const backPad = new THREE.Mesh(
      new THREE.BoxGeometry(seatRadius * 1.48, 0.36, 0.08),
      cushionMat
    );
    backPad.position.set(0, seatHeight + 0.34, backZ + 0.02);
    backPad.castShadow = true;
    g.add(backPad);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(seatRadius * 1.56, 0.05, 0.095),
      legMat
    );
    rail.position.set(0, seatHeight + 0.54, backZ + 0.03);
    g.add(rail);
  }

  return g;
}

/**
 * Creates a detailed plump floor cushion with piped trim & 4 corner tassels.
 */
export function buildDetailedFloorCushion(
  radius: number,
  height: number,
  mainMat: THREE.Material,
  accentMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.96, radius, height * 0.88, 20),
    mainMat
  );
  body.position.y = height * 0.44;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Gently domed top pad so it looks plush & soft
  const topDome = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.95, 18, 10), mainMat);
  topDome.scale.set(1, (height * 0.28) / radius, 1);
  topDome.position.y = height * 0.78;
  g.add(topDome);

  // Piped decorative seam around upper rim
  const piping = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.95, 0.016, 8, 24), accentMat);
  piping.rotation.x = Math.PI / 2;
  piping.position.y = height * 0.82;
  g.add(piping);

  // Center tufted button
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 12), accentMat);
  btn.position.y = height + 0.002;
  g.add(btn);

  // 4 playful perimeter tassels
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 8), accentMat);
    tassel.position.set(Math.cos(ang) * (radius + 0.02), 0.04, Math.sin(ang) * (radius + 0.02));
    g.add(tassel);
  }
  return g;
}

/**
 * Creates a detailed ceramic/porcelain teapot with body, curved spout, handle, and domed lid.
 */
export function buildDetailedTeapot(
  bodyMat: THREE.Material,
  accentMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), bodyMat);
  body.scale.set(1, 0.82, 1);
  body.position.y = 0.11;
  body.castShadow = true;
  g.add(body);

  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.025, 12), accentMat);
  foot.position.y = 0.012;
  g.add(foot);

  // Domed lid + knob
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), accentMat);
  lid.scale.set(1, 0.45, 1);
  lid.position.y = 0.21;
  g.add(lid);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), accentMat);
  knob.position.y = 0.245;
  g.add(knob);

  // Curved spout (+X)
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.13, 8), bodyMat);
  spout.position.set(0.145, 0.145, 0);
  spout.rotation.z = -0.82;
  g.add(spout);

  // Arched handle (-X)
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.014, 8, 14, Math.PI * 1.25),
    accentMat
  );
  handle.position.set(-0.115, 0.12, 0);
  handle.rotation.z = Math.PI * 0.42;
  g.add(handle);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Creates a detailed mug or teacup with handle, saucer, and warm tea/coffee liquid inside.
 */
export function buildDetailedCup(options: {
  cupMat: THREE.Material;
  liquidColor?: string;
  withSaucer?: boolean;
  scale?: number;
}): THREE.Group {
  const { cupMat, liquidColor = '#9b643b', withSaucer = true, scale = 1 } = options;
  const g = new THREE.Group();

  if (withSaucer) {
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.068, 0.016, 14), cupMat);
    saucer.position.y = 0.008;
    g.add(saucer);
  }

  const baseY = withSaucer ? 0.016 : 0;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.088, 14), cupMat);
  cup.position.y = baseY + 0.044;
  cup.castShadow = true;
  g.add(cup);

  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.049, 0.049, 0.01, 12),
    new THREE.MeshStandardMaterial({ color: liquidColor, roughness: 0.2 })
  );
  liquid.position.y = baseY + 0.082;
  g.add(liquid);

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.008, 6, 12, Math.PI * 1.3),
    cupMat
  );
  handle.position.set(0.055, baseY + 0.048, 0);
  handle.rotation.z = -Math.PI * 0.6;
  g.add(handle);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Creates a realistic lush potted plant with ribbed planter, dark soil, stems, leaves, and optional blossoms.
 */
export function buildDetailedPottedPlant(options: {
  potColor?: string;
  leafColor?: string;
  flowerColor?: string;
  scale?: number;
  tall?: boolean;
}): THREE.Group {
  const {
    potColor = '#c87752',
    leafColor = '#4f8c56',
    flowerColor,
    scale = 1,
    tall = false,
  } = options;
  const g = new THREE.Group();

  const potMat = new THREE.MeshStandardMaterial({ color: potColor, roughness: 0.78 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#453224', roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.68 });
  const darkLeafMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(leafColor).multiplyScalar(0.82),
    roughness: 0.72,
  });

  // Tapered pot + decorative top collar rim
  const potH = tall ? 0.38 : 0.24;
  const potR = tall ? 0.22 : 0.16;
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(potR, potR * 0.74, potH, 14), potMat);
  pot.position.y = potH / 2;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(potR * 0.98, 0.022, 8, 18),
    potMat
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = potH - 0.015;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(potR * 0.88, potR * 0.85, 0.025, 12), soilMat);
  soil.position.y = potH - 0.02;
  g.add(soil);

  // Sculpted radiating leaves & stems
  const leafCount = tall ? 9 : 7;
  for (let i = 0; i < leafCount; i++) {
    const ang = (i / leafCount) * Math.PI * 2 + (i % 2) * 0.22;
    const stemH = (tall ? 0.38 : 0.18) + (i % 3) * (tall ? 0.13 : 0.06);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.014, stemH, 6),
      darkLeafMat
    );
    stem.position.set(Math.cos(ang) * potR * 0.36, potH + stemH * 0.42, Math.sin(ang) * potR * 0.36);
    stem.rotation.z = -Math.cos(ang) * 0.32;
    stem.rotation.x = Math.sin(ang) * 0.32;
    g.add(stem);

    const blade = new THREE.Mesh(
      new THREE.SphereGeometry(tall ? 0.12 : 0.085, 8, 6),
      i % 2 === 0 ? leafMat : darkLeafMat
    );
    blade.scale.set(0.72, 1.45, 0.26);
    blade.position.set(
      Math.cos(ang) * (potR * 0.72 + (i % 2) * 0.05),
      potH + stemH * 0.82,
      Math.sin(ang) * (potR * 0.72 + (i % 2) * 0.05)
    );
    blade.rotation.y = -ang + Math.PI / 2;
    blade.rotation.x = 0.55;
    blade.castShadow = true;
    g.add(blade);
  }

  // Multi-petal blossoms when flowerColor is given
  if (flowerColor) {
    const petalMat = new THREE.MeshStandardMaterial({ color: flowerColor, roughness: 0.62 });
    const centerMat = new THREE.MeshStandardMaterial({ color: '#ffd966', roughness: 0.6 });
    const blossomCount = tall ? 5 : 4;
    for (let b = 0; b < blossomCount; b++) {
      const ang = (b / blossomCount) * Math.PI * 2 + 0.4;
      const bx = Math.cos(ang) * potR * 0.48;
      const bz = Math.sin(ang) * potR * 0.48;
      const by = potH + (tall ? 0.52 : 0.26) + (b % 2) * 0.08;
      const flower = new THREE.Group();
      flower.position.set(bx, by, bz);
      flower.rotation.x = Math.sin(ang) * 0.35;
      flower.rotation.z = -Math.cos(ang) * 0.35;

      const center = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), centerMat);
      flower.add(center);
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), petalMat);
        petal.scale.set(1.1, 0.45, 0.85);
        petal.position.set(Math.cos(pa) * 0.038, 0, Math.sin(pa) * 0.038);
        flower.add(petal);
      }
      g.add(flower);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Builds a realistic open hinged laptop with metallic chassis, keyboard texture, trackpad, and glowing custom canvas screen!
 */
export function buildDetailedLaptop(options: {
  chassisColor?: string;
  screenTheme: 'chief' | 'music' | 'cozy';
  accentHex: string;
  scale?: number;
}): THREE.Group {
  const { chassisColor = '#d6dae2', screenTheme, accentHex, scale = 1 } = options;
  const g = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: chassisColor,
    metalness: 0.58,
    roughness: 0.28,
  });

  // Lower deck
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.32), bodyMat);
  base.position.y = 0.01;
  base.castShadow = true;
  g.add(base);

  // Keyboard texture canvas
  const kbCanvas = document.createElement('canvas');
  kbCanvas.width = 256;
  kbCanvas.height = 128;
  const kCtx = kbCanvas.getContext('2d')!;
  kCtx.fillStyle = '#262932';
  kCtx.fillRect(0, 0, 256, 128);
  kCtx.fillStyle = '#3b404e';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 13; c++) {
      kCtx.fillRect(10 + c * 18.2, 10 + r * 17, 14, 13);
    }
  }
  kCtx.fillStyle = '#8b92a3';
  kCtx.fillRect(88, 100, 80, 22);
  const kbTex = new THREE.CanvasTexture(kbCanvas);
  kbTex.colorSpace = THREE.SRGBColorSpace;

  const kbPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.41, 0.24),
    new THREE.MeshStandardMaterial({ map: kbTex, roughness: 0.6 })
  );
  kbPlane.rotation.x = -Math.PI / 2;
  kbPlane.position.set(0, 0.022, 0.01);
  g.add(kbPlane);

  // Hinged display lid
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.02, -0.155);
  lidGroup.rotation.x = -0.24;
  g.add(lidGroup);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.31, 0.016), bodyMat);
  lid.position.set(0, 0.155, 0);
  lid.castShadow = true;
  lidGroup.add(lid);

  // Screen canvas
  const scCanvas = document.createElement('canvas');
  scCanvas.width = 256;
  scCanvas.height = 160;
  const sCtx = scCanvas.getContext('2d')!;
  if (screenTheme === 'chief') {
    sCtx.fillStyle = '#182b3a';
    sCtx.fillRect(0, 0, 256, 160);
    sCtx.fillStyle = '#25435a';
    sCtx.fillRect(10, 10, 236, 26);
    sCtx.fillStyle = '#8be4ff';
    sCtx.font = 'bold 14px sans-serif';
    sCtx.fillText('RABBIT KINGDOM OS  100%', 18, 28);
    // Happiness bar chart
    const bars = [0.7, 0.88, 0.96, 0.82, 1.0];
    bars.forEach((v, idx) => {
      sCtx.fillStyle = idx % 2 === 0 ? '#74e3a8' : '#ffd56b';
      sCtx.fillRect(24 + idx * 42, 136 - v * 72, 26, v * 72);
    });
  } else if (screenTheme === 'music') {
    sCtx.fillStyle = '#241c2c';
    sCtx.fillRect(0, 0, 256, 160);
    sCtx.fillStyle = '#3b2c47';
    sCtx.fillRect(10, 10, 236, 24);
    sCtx.fillStyle = '#ffb5d0';
    sCtx.font = 'bold 13px sans-serif';
    sCtx.fillText('♪ ROSE ACOUSTIC STUDIO', 18, 26);
    // Waveform tracks
    const cols = ['#ff8fb8', '#9be2ff', '#ffd580'];
    cols.forEach((col, row) => {
      sCtx.fillStyle = col;
      for (let i = 0; i < 24; i++) {
        const h = 6 + ((i * 19 + row * 13) % 22);
        sCtx.fillRect(16 + i * 9.5, 58 + row * 34 - h / 2, 6, h);
      }
    });
  } else {
    sCtx.fillStyle = '#1b2638';
    sCtx.fillRect(0, 0, 256, 160);
    sCtx.fillStyle = accentHex;
    sCtx.fillRect(14, 14, 228, 30);
    sCtx.fillStyle = '#ffffff';
    sCtx.fillRect(18, 56, 140, 12);
    sCtx.fillRect(18, 78, 190, 12);
    sCtx.fillRect(18, 100, 110, 12);
  }

  const scTex = new THREE.CanvasTexture(scCanvas);
  scTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.27),
    new THREE.MeshStandardMaterial({
      map: scTex,
      emissiveMap: scTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.65,
      roughness: 0.2,
    })
  );
  screen.position.set(0, 0.155, 0.01);
  lidGroup.add(screen);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Creates a detailed book stack (3 neatly angled hardcover books with page blocks).
 */
export function buildBookStack(colors: [string, string, string], scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pageMat = new THREE.MeshStandardMaterial({ color: '#fbf5e6', roughness: 0.9 });
  let curY = 0;
  colors.forEach((col, i) => {
    const bw = 0.24 - i * 0.018;
    const bh = 0.042;
    const bd = 0.18 - i * 0.012;
    const book = new THREE.Group();
    const coverMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 });
    const cover = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), coverMat);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.015, bh - 0.012, bd - 0.012), pageMat);
    pages.position.x = 0.008;
    book.add(cover, pages);
    book.position.y = curY + bh / 2;
    book.rotation.y = (i - 1) * 0.16;
    g.add(book);
    curY += bh;
  });
  g.scale.setScalar(scale);
  return g;
}

/**
 * Creates a detailed sunlit cottage window with recessed wooden sill, cross mullions,
 * outside garden sky view, brass curtain rod with finials, and pleated fabric curtains!
 */
export function buildDetailedWindow(
  spec: RabbitHomeSpec,
  palette: RabbitHomeMaterialPalette
): THREE.Group {
  const g = new THREE.Group();
  const winW = 1.65;
  const winH = 1.48;

  // Sky + meadow outside view texture
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#9bd4f8');
  sky.addColorStop(0.62, '#e2f4ff');
  sky.addColorStop(0.75, '#fff6dc');
  sky.addColorStop(1, '#9cd188');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 256);
  // Fluffy clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (const [cx, cy, r] of [
    [76, 78, 28],
    [102, 72, 32],
    [126, 80, 24],
    [186, 114, 24],
    [208, 110, 26],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant rolling green hill
  ctx.fillStyle = '#7bb86a';
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.quadraticCurveTo(128, 184, 256, 224);
  ctx.lineTo(256, 256);
  ctx.closePath();
  ctx.fill();
  const viewTex = new THREE.CanvasTexture(canvas);
  viewTex.colorSpace = THREE.SRGBColorSpace;

  // Outer frame (oriented along Z on the left wall: depth along X, width along Z)
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, winW + 0.16), palette.trimMat);
  frameTop.position.set(0.06, winH / 2 + 0.03, 0);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, winW + 0.16), palette.trimMat);
  frameBot.position.set(0.06, -winH / 2 - 0.03, 0);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, winW + 0.34), palette.trimMat);
  sill.position.set(0.12, -winH / 2 - 0.08, 0);
  sill.castShadow = true;

  for (const sz of [-winW / 2 - 0.04, winW / 2 + 0.04]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.12, winH + 0.08, 0.1), palette.trimMat);
    jamb.position.set(0.06, 0, sz);
    g.add(jamb);
  }
  g.add(frameTop, frameBot, sill);

  // Glowing scenic glass pane
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(winW - 0.04, winH - 0.04),
    new THREE.MeshStandardMaterial({
      map: viewTex,
      emissiveMap: viewTex,
      emissive: new THREE.Color('#fff5dc'),
      emissiveIntensity: 0.62,
      roughness: 0.18,
    })
  );
  glass.rotation.y = Math.PI / 2;
  glass.position.set(0.055, 0, 0);
  g.add(glass);

  // Window cross mullions
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.06, winH, 0.05), palette.trimMat);
  mullV.position.set(0.08, 0, 0);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, winW), palette.trimMat);
  mullH.position.set(0.08, 0.06, 0);
  g.add(mullV, mullH);

  // Tiny flower pot sitting on the window sill!
  const miniPot = buildDetailedPottedPlant({
    potColor: '#fffaf4',
    leafColor: '#569c5d',
    flowerColor: spec.accentColor,
    scale: 0.42,
  });
  miniPot.position.set(0.15, -winH / 2 - 0.05, 0.32);
  g.add(miniPot);

  // Brass curtain rod + decorative sphere finials
  const rodLen = winW + 0.72;
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, rodLen, 10),
    palette.goldMat
  );
  rod.rotation.x = Math.PI / 2;
  rod.position.set(0.16, winH / 2 + 0.2, 0);
  g.add(rod);

  for (const sz of [-rodLen / 2 - 0.03, rodLen / 2 + 0.03]) {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), palette.goldMat);
    finial.position.set(0.16, winH / 2 + 0.2, sz);
    g.add(finial);
  }

  // Pleated fabric curtains flanking both sides of the window + tie-back bands
  const curtainMat = createFabricMaterial({
    color: spec.accentColor,
    roughness: 0.88,
    sheen: 0.38,
    sheenColor: new THREE.Color('#ffffff'),
  });
  for (const side of [-1, 1]) {
    for (let pleat = 0; pleat < 3; pleat++) {
      const pMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.085, winH + 0.56, 8),
        curtainMat
      );
      pMesh.scale.set(0.65, 1, 1);
      pMesh.position.set(
        0.16 + (pleat % 2) * 0.015,
        -0.06,
        side * (winW / 2 + 0.04 + pleat * 0.1)
      );
      g.add(pMesh);
    }
    const tie = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.018, 6, 12),
      palette.goldMat
    );
    tie.rotation.x = Math.PI / 2;
    tie.position.set(0.16, -0.3, side * (winW / 2 + 0.15));
    g.add(tie);
  }

  return g;
}

/**
 * Builds the detailed personalized Bed / Futon + Canopy + Throw Blanket + Cushions.
 */
export function buildDetailedBed(options: {
  spec: RabbitHomeSpec;
  palette: RabbitHomeMaterialPalette;
  bedW: number;
  bedL: number;
  bedTopY: number;
  isTatamiBed: boolean;
  isCloudBed: boolean;
}): THREE.Group {
  const { spec, palette, bedW, bedL, bedTopY, isTatamiBed, isCloudBed } = options;
  const bedGroup = new THREE.Group();

  if (!isTatamiBed) {
    // Raised slatted wooden bed frame with corner posts & turned legs
    const frameH = 0.22;
    const frameBase = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.16, frameH, bedL + 0.16),
      palette.woodMat
    );
    frameBase.position.y = 0.24;
    frameBase.castShadow = true;
    frameBase.receiveShadow = true;
    bedGroup.add(frameBase);

    // Decorative side trim molding
    const sideTrim = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.2, 0.045, bedL + 0.2),
      palette.darkWoodMat
    );
    sideTrim.position.y = 0.15;
    bedGroup.add(sideTrim);

    // 4 sturdy turned wooden legs + footboard corner posts
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.042, 0.18, 10),
          palette.darkWoodMat
        );
        leg.position.set(sx * (bedW / 2 + 0.03), 0.09, sz * (bedL / 2 + 0.03));
        bedGroup.add(leg);
      }
      // Footboard corner finial posts (kept tidy below mattress overhang so big bunnies never clip)
      const footPost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.056, 0.48, 10),
        palette.woodMat
      );
      footPost.position.set(sx * (bedW / 2 + 0.07), 0.28, bedL / 2 + 0.08);
      const footCap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), palette.goldMat);
      footCap.position.set(sx * (bedW / 2 + 0.07), 0.54, bedL / 2 + 0.08);
      bedGroup.add(footPost, footCap);
    }

    // Low sculpted footboard rail (sits below mattress top for clean sleeping clearance)
    const footBoard = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.14, 0.2, 0.08),
      palette.roofTintMat
    );
    footBoard.position.set(0, 0.32, bedL / 2 + 0.08);
    footBoard.castShadow = true;
    bedGroup.add(footBoard);

    // Sculpted paneled headboard with crown molding & themed accents
    const hbH = isCloudBed ? 1.28 : 1.18;
    const headboard = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.18, hbH, 0.15),
      palette.roofTintMat
    );
    headboard.position.set(0, hbH / 2 + 0.12, -bedL / 2 - 0.06);
    headboard.castShadow = true;
    bedGroup.add(headboard);

    const hbCrown = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.28, 0.09, 0.21),
      palette.trimMat
    );
    hbCrown.position.set(0, hbH + 0.14, -bedL / 2 - 0.06);
    bedGroup.add(hbCrown);

    // Tufted/paneled headboard insets
    const panelCount = 3;
    const pW = (bedW - 0.28) / panelCount;
    for (let i = 0; i < panelCount; i++) {
      const px = -bedW / 2 + 0.14 + pW / 2 + i * (pW + 0.04) - 0.04;
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(pW - 0.06, 0.62, 0.04),
        isCloudBed ? palette.sheetMat : palette.accentMat
      );
      panel.position.set(px, 0.84, -bedL / 2 + 0.02);
      bedGroup.add(panel);
    }

    // Cute carved bunny-ear headboard emblem on top center!
    for (const sx of [-0.14, 0.14]) {
      const ear = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.055, 0.22, 6, 10),
        palette.trimMat
      );
      ear.scale.set(1, 1, 0.45);
      ear.position.set(sx, hbH + 0.34, -bedL / 2 - 0.06);
      ear.rotation.z = -sx * 1.1;
      bedGroup.add(ear);
    }
  } else {
    // Japanese tatami floor futon frame with subtle dark wooden low platform border
    const tatamiFrame = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.18, 0.07, bedL + 0.18),
      palette.darkWoodMat
    );
    tatamiFrame.position.y = 0.035;
    tatamiFrame.receiveShadow = true;
    bedGroup.add(tatamiFrame);
  }

  // Mattress with rounded soft feel
  const mattressH = isTatamiBed ? 0.16 : 0.26;
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(bedW, mattressH, bedL),
    palette.sheetMat
  );
  mattress.position.y = bedTopY - mattressH / 2;
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  // Plush duvet + folded white cuff along upper edge + draped side flaps
  const duvetH = isCloudBed ? 0.24 : 0.14;
  const duvetL = bedL * 0.68;
  const duvetZ = bedL * 0.16;
  const duvet = new THREE.Mesh(
    new THREE.BoxGeometry(bedW + 0.06, duvetH, duvetL),
    palette.bedFabricMat
  );
  duvet.position.set(0, bedTopY + (isCloudBed ? 0.08 : 0.04), duvetZ);
  duvet.castShadow = true;
  bedGroup.add(duvet);

  // Folded crisp top sheet cuff where the duvet folds back
  const cuff = new THREE.Mesh(
    new THREE.CylinderGeometry(duvetH * 0.56, duvetH * 0.56, bedW + 0.08, 12),
    palette.sheetMat
  );
  cuff.rotation.z = Math.PI / 2;
  cuff.position.set(0, bedTopY + (isCloudBed ? 0.09 : 0.05), duvetZ - duvetL / 2);
  bedGroup.add(cuff);

  // Cozy knitted throw runner draped across foot of bed
  const throwRunner = new THREE.Mesh(
    new THREE.BoxGeometry(bedW + 0.1, duvetH + 0.025, 0.44),
    palette.accentMat
  );
  throwRunner.position.set(0, bedTopY + (isCloudBed ? 0.085 : 0.042), bedL * 0.34);
  bedGroup.add(throwRunner);

  // Fluffy shaped pillows with subtle piping + decorative center throw cushion
  const pillowCount = isCloudBed ? 3 : 2;
  for (let i = 0; i < pillowCount; i++) {
    const px = pillowCount === 3 ? (i - 1) * 0.68 : i === 0 ? -0.48 : 0.48;
    const pGroup = new THREE.Group();
    pGroup.position.set(px, bedTopY + 0.12, -bedL / 2 + 0.42);
    pGroup.rotation.x = 0.22;

    const pillow = new THREE.Mesh(
      new THREE.SphereGeometry(isCloudBed ? 0.34 : 0.27, 14, 10),
      i === 1 && isCloudBed ? palette.accentMat : palette.sheetMat
    );
    pillow.scale.set(1.28, 0.48, 0.88);
    pillow.castShadow = true;
    pGroup.add(pillow);

    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(isCloudBed ? 0.31 : 0.25, 0.015, 6, 18),
      palette.roofTintMat
    );
    trim.rotation.x = Math.PI / 2;
    trim.scale.set(1.26, 0.86, 1);
    pGroup.add(trim);
    bedGroup.add(pGroup);
  }

  // Cute accent bolster / plushie pillow near front of pillows
  const accentPillow = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    palette.roofTintMat
  );
  accentPillow.scale.set(1.15, 0.72, 0.55);
  accentPillow.position.set(0, bedTopY + 0.14, -bedL / 2 + 0.74);
  accentPillow.rotation.x = 0.35;
  bedGroup.add(accentPillow);

  // Extra cloud puffs around headboard for Sleepy Bunny
  if (isCloudBed) {
    const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 });
    for (let i = -2; i <= 2; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.26 + (2 - Math.abs(i)) * 0.05, 10, 8),
        cloudMat
      );
      puff.position.set(i * 0.46, 1.48 + (2 - Math.abs(i)) * 0.06, -bedL / 2 - 0.04);
      bedGroup.add(puff);
    }
  }

  // Four-poster golden canopy with draped curtains for Wedding Villa & Oil Kings' Golden Palace
  if (spec.archStyle === 'weddingVilla' || spec.archStyle === 'oilKingsPalace') {
    const isPalace = spec.archStyle === 'oilKingsPalace';
    const sheerMat = new THREE.MeshStandardMaterial({
      color: isPalace ? '#fbe9ba' : '#fff4f8',
      transparent: true,
      opacity: isPalace ? 0.78 : 0.68,
      roughness: isPalace ? 0.65 : 0.85,
    });
    for (const sx of [-bedW / 2 - 0.04, bedW / 2 + 0.04]) {
      for (const sz of [-bedL / 2 - 0.04, bedL / 2 + 0.04]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 2.42, 10), palette.goldMat);
        post.position.set(sx, 1.21, sz);
        bedGroup.add(post);

        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), palette.goldMat);
        finial.position.set(sx, 2.46, sz);
        bedGroup.add(finial);

        // Tied sheer corner drape
        const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 2.2, 8), sheerMat);
        drape.position.set(sx * 0.96, 1.22, sz * 0.96);
        bedGroup.add(drape);

        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 12), palette.roofTintMat);
        tie.rotation.x = Math.PI / 2;
        tie.position.set(sx * 0.96, 0.96, sz * 0.96);
        bedGroup.add(tie);
      }
    }
    // Top gold canopy rails
    for (const sz of [-bedL / 2 - 0.04, bedL / 2 + 0.04]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, bedW + 0.14, 8),
        palette.goldMat
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 2.4, sz);
      bedGroup.add(bar);
    }
    for (const sx of [-bedW / 2 - 0.04, bedW / 2 + 0.04]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, bedL + 0.14, 8),
        palette.goldMat
      );
      bar.rotation.x = Math.PI / 2;
      bar.position.set(sx, 2.4, 0);
      bedGroup.add(bar);
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.08, 0.05, bedL + 0.08), sheerMat);
    canopy.position.y = 2.42;
    bedGroup.add(canopy);
  }

  return bedGroup;
}

/**
 * Builds a detailed bedside nightstand with legs, drawers, brass knobs, books,
 * twin-bell alarm clock, and a complete articulated table lamp (base, stem, shade, finial)!
 */
export function buildDetailedNightstand(
  spec: RabbitHomeSpec,
  palette: RabbitHomeMaterialPalette
): THREE.Group {
  const g = new THREE.Group();
  const w = 0.64;
  const h = 0.58;
  const d = 0.54;

  // Main nightstand cabinet raised on 4 short legs
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.14, d), palette.woodMat);
  body.position.y = 0.12 + (h - 0.14) / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Beveled overhanging top slab
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.045, d + 0.06), palette.darkWoodMat);
  top.position.y = h - 0.01;
  top.castShadow = true;
  g.add(top);

  // 4 tapered legs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.02, 0.12, 8),
        palette.darkWoodMat
      );
      leg.position.set(sx * (w / 2 - 0.06), 0.06, sz * (d / 2 - 0.06));
      g.add(leg);
    }
  }

  // Two front drawers with brass knobs (+Z)
  for (let i = 0; i < 2; i++) {
    const dy = 0.23 + i * 0.19;
    const face = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.15, 0.024), palette.trimMat);
    face.position.set(0, dy, d / 2 + 0.01);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), palette.goldMat);
    knob.position.set(0, dy, d / 2 + 0.032);
    g.add(face, knob);
  }

  // Complete articulated bedside table lamp (left-back of nightstand top)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-0.08, h + 0.012, -0.04);
  g.add(lampGroup);

  const lampFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.035, 14), palette.goldMat);
  lampFoot.position.y = 0.017;
  const lampBody = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), palette.accentMat);
  lampBody.scale.set(1, 1.35, 1);
  lampBody.position.y = 0.11;
  const lampNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.12, 8), palette.goldMat);
  lampNeck.position.y = 0.23;
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.19, 0.22, 16, 1, false),
    new THREE.MeshStandardMaterial({
      color: '#fff4d6',
      emissive: '#ffd27a',
      emissiveIntensity: 0.78,
      roughness: 0.35,
    })
  );
  lampShade.position.y = 0.34;
  const shadeRingTop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 16), palette.goldMat);
  shadeRingTop.rotation.x = Math.PI / 2;
  shadeRingTop.position.y = 0.45;
  const shadeRingBot = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.008, 6, 16), palette.goldMat);
  shadeRingBot.rotation.x = Math.PI / 2;
  shadeRingBot.position.y = 0.23;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), palette.goldMat);
  finial.position.y = 0.475;
  lampGroup.add(lampFoot, lampBody, lampNeck, lampShade, shadeRingTop, shadeRingBot, finial);

  // Cute twin-bell alarm clock on right-front of nightstand top
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0.18, h + 0.012, 0.12);
  clockGroup.rotation.y = -0.35;
  g.add(clockGroup);

  const clockCase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.04, 14),
    palette.roofTintMat
  );
  clockCase.rotation.x = Math.PI / 2;
  clockCase.position.y = 0.075;
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.056, 14),
    new THREE.MeshStandardMaterial({ color: '#fffdf7', roughness: 0.4 })
  );
  clockFace.position.set(0, 0.075, 0.022);
  // Minute & hour hands
  const hand1 = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.036, 0.004), palette.darkMat);
  hand1.position.set(0, 0.09, 0.025);
  const hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.008, 0.004), palette.darkMat);
  hand2.position.set(0.012, 0.075, 0.025);
  clockGroup.add(clockCase, clockFace, hand1, hand2);

  for (const sx of [-1, 1]) {
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), palette.goldMat);
    bell.position.set(sx * 0.052, 0.135, 0);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.025, 6), palette.goldMat);
    foot.position.set(sx * 0.04, 0.012, 0);
    clockGroup.add(bell, foot);
  }

  // Tiny bedtime book beside the lamp
  const bedtimeBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.028, 0.14),
    new THREE.MeshStandardMaterial({ color: spec.bedAccentColor, roughness: 0.8 })
  );
  bedtimeBook.position.set(-0.08, h + 0.024, 0.17);
  bedtimeBook.rotation.y = 0.2;
  g.add(bedtimeBook);

  return g;
}

/**
 * Builds a floating back-wall shelf with miniature books, framed snapshot, and ceramic trinkets,
 * plus an overhead ceiling pendant lamp & cozy corner decor!
 */
export function buildRoomStorytellingDecor(options: {
  spec: RabbitHomeSpec;
  palette: RabbitHomeMaterialPalette;
  roomW: number;
  roomD: number;
  roomH: number;
  backWallGroup: THREE.Group;
  leftWallGroup: THREE.Group;
  rightWallGroup: THREE.Group;
  root: THREE.Group;
}): { hangingAccent?: THREE.Object3D } {
  const { spec, palette, roomW, roomD, roomH, backWallGroup, leftWallGroup, rightWallGroup, root } =
    options;

  // 1. Baseboards, crown molding & chair rail around all 3 walls
  const addWallTrim = (
    parent: THREE.Group,
    length: number,
    y: number,
    h: number,
    thick: number,
    axis: 'back' | 'left' | 'right',
    mat: THREE.Material
  ) => {
    const geo =
      axis === 'back'
        ? new THREE.BoxGeometry(length, h, thick)
        : new THREE.BoxGeometry(thick, h, length);
    const mesh = new THREE.Mesh(geo, mat);
    if (axis === 'back') mesh.position.set(0, y, -roomD / 2 + 0.14);
    else if (axis === 'left') mesh.position.set(-roomW / 2 + 0.14, y, 0);
    else mesh.position.set(roomW / 2 - 0.14, y, 0);
    parent.add(mesh);
  };

  // Baseboards + crown molding + chair rail on left, right, back
  addWallTrim(leftWallGroup, roomD, 0.12, 0.24, 0.08, 'left', palette.trimMat);
  addWallTrim(rightWallGroup, roomD, 0.12, 0.24, 0.08, 'right', palette.trimMat);
  addWallTrim(backWallGroup, roomW, roomH - 0.1, 0.18, 0.12, 'back', palette.trimMat);
  addWallTrim(leftWallGroup, roomD, roomH - 0.1, 0.18, 0.12, 'left', palette.trimMat);
  addWallTrim(rightWallGroup, roomD, roomH - 0.1, 0.18, 0.12, 'right', palette.trimMat);

  // Subtle wainscot chair rail at y = 1.15
  const railMat = palette.trimMat;
  addWallTrim(backWallGroup, roomW, 1.12, 0.06, 0.07, 'back', railMat);
  addWallTrim(leftWallGroup, roomD, 1.12, 0.06, 0.07, 'left', railMat);
  addWallTrim(rightWallGroup, roomD, 1.12, 0.06, 0.07, 'right', railMat);

  // Corner pilasters framing the room cleanly
  for (const sx of [-1, 1]) {
    const cornerPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, roomH, 0.18),
      palette.trimMat
    );
    cornerPost.position.set(sx * (roomW / 2 - 0.14), roomH / 2, -roomD / 2 + 0.14);
    backWallGroup.add(cornerPost);
  }

  // 2. Floating wall shelf on back-right wall (above hobby station) with books & tiny ceramic vase
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(2.55, 2.55, -roomD / 2 + 0.22);
  backWallGroup.add(shelfGroup);

  const plank = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.06, 0.28), palette.woodMat);
  plank.castShadow = true;
  shelfGroup.add(plank);

  for (const bx of [-0.58, 0.58]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.22), palette.goldMat);
    bracket.position.set(bx, -0.11, -0.02);
    shelfGroup.add(bracket);
  }

  // Row of colorful miniature books on left half of shelf
  const bookCols = [spec.roofColor, spec.accentColor, '#f2cf78', '#7ba89b', '#d98a82'];
  for (let i = 0; i < 5; i++) {
    const bh = 0.22 + (i % 3) * 0.04;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, bh, 0.18),
      new THREE.MeshStandardMaterial({ color: bookCols[i], roughness: 0.72 })
    );
    book.position.set(-0.62 + i * 0.075, 0.03 + bh / 2, 0);
    shelfGroup.add(book);
  }
  // Leaning book
  const leanBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.24, 0.18),
    new THREE.MeshStandardMaterial({ color: spec.bedColor, roughness: 0.72 })
  );
  leanBook.position.set(-0.2, 0.14, 0);
  leanBook.rotation.z = -0.28;
  shelfGroup.add(leanBook);

  // Cute ceramic rabbit-ear figurine & mini potted succulent on right half of shelf
  const miniVase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.075, 0.18, 10),
    palette.sheetMat
  );
  miniVase.position.set(0.24, 0.12, 0);
  const vaseBloom = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 8, 8),
    palette.roofTintMat
  );
  vaseBloom.position.set(0.24, 0.24, 0);
  shelfGroup.add(miniVase, vaseBloom);

  const miniSucculent = buildDetailedPottedPlant({
    potColor: '#e9c89b',
    leafColor: '#5fa36c',
    scale: 0.36,
  });
  miniSucculent.position.set(0.58, 0.03, 0);
  shelfGroup.add(miniSucculent);

  // 3. Cute vintage round wall clock on back-left wall above bed
  const wallClock = new THREE.Group();
  wallClock.position.set(-2.55, 2.72, -roomD / 2 + 0.16);
  backWallGroup.add(wallClock);

  const clockRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.04, 10, 24),
    palette.goldMat
  );
  const clockDial = new THREE.Mesh(
    new THREE.CircleGeometry(0.31, 24),
    new THREE.MeshStandardMaterial({ color: '#fffcf4', roughness: 0.5 })
  );
  clockDial.position.z = -0.01;
  const hHand = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.01), palette.darkMat);
  hHand.position.set(0, 0.05, 0.02);
  const mHand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.01), palette.roofTintMat);
  mHand.position.set(0.06, 0.01, 0.025);
  wallClock.add(clockRim, clockDial, hHand, mHand);
  // 12 subtle hour ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.035, 0.01), palette.darkMat);
    tick.position.set(Math.sin(a) * 0.24, Math.cos(a) * 0.24, 0.015);
    tick.rotation.z = -a;
    wallClock.add(tick);
  }

  // 4. Right-wall decorative framed mini art gallery (2 matching frames)
  for (let i = 0; i < 2; i++) {
    const fg = new THREE.Group();
    fg.position.set(roomW / 2 - 0.15, 2.48, 0.65 + i * 1.15);
    fg.rotation.y = -Math.PI / 2;
    const fOuter = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.02, 0.06), palette.woodMat);
    const fMat = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.9),
      new THREE.MeshStandardMaterial({ color: '#fffaf2', roughness: 0.85 })
    );
    fMat.position.z = 0.034;
    const artInner = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.68),
      new THREE.MeshStandardMaterial({
        color: i === 0 ? spec.accentColor : spec.roofColor,
        roughness: 0.72,
      })
    );
    artInner.position.z = 0.038;
    // Cute minimalist geometric motif inside frame
    const motif = new THREE.Mesh(
      new THREE.CircleGeometry(0.14, 16),
      new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.7 })
    );
    motif.position.set(0, i === 0 ? 0.06 : -0.05, 0.042);
    fg.add(fOuter, fMat, artInner, motif);
    rightWallGroup.add(fg);
  }

  // 5. Lush corner potted floor plant (front-left corner, safely tucked out of walking path)
  const cornerPlant = buildDetailedPottedPlant({
    potColor:
      spec.archStyle === 'velvetLoft'
        ? '#2c2b33'
        : spec.archStyle === 'oilKingsPalace'
          ? '#d8b464'
          : '#cf7c55',
    leafColor:
      spec.archStyle === 'christmasCabin' || spec.archStyle === 'aibaStudio'
        ? '#2a6f46'
        : '#4a8b55',
    flowerColor:
      spec.archStyle === 'velvetLoft'
        ? undefined
        : spec.archStyle === 'spotlessCottage'
          ? '#b894d4'
          : spec.accentColor,
    tall: true,
    scale: 1.08,
  });
  cornerPlant.position.set(-roomW / 2 + 0.62, 0, roomD / 2 - 0.65);
  root.add(cornerPlant);

  // 6. Cute pair of bunny house slippers neatly parked beside the bed!
  const slipperMat = createFabricMaterial({ color: spec.roofColor, roughness: 0.9 });
  const slipperInner = createFabricMaterial({ color: '#fffaf4', roughness: 0.92 });
  for (let s = 0; s < 2; s++) {
    const sl = new THREE.Group();
    sl.position.set(-1.02 + s * 0.2, 0.025, -0.22 + (s === 0 ? 0.03 : -0.02));
    sl.rotation.y = 0.28 + s * 0.14;
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.12, 6, 8), slipperMat);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1, 1, 0.45);
    const vamp = new THREE.Mesh(new THREE.SphereGeometry(0.066, 8, 6), slipperInner);
    vamp.scale.set(0.95, 0.65, 1.15);
    vamp.position.set(0, 0.022, 0.04);
    sl.add(sole, vamp);
    root.add(sl);
  }

  // 7. Hanging ceiling pendant light fixture (warm focal centerpiece overhead!)
  const pendant = new THREE.Group();
  pendant.position.set(0, roomH - 0.05, -0.1);
  pendant.userData.dynamicMatrix = true;
  root.add(pendant);

  const ceilingCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.06, 14),
    palette.goldMat
  );
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.72, 8),
    palette.darkMat
  );
  cord.position.y = -0.36;
  const shade = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    palette.roofTintMat
  );
  shade.position.y = -0.78;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 12, 10),
    new THREE.MeshStandardMaterial({
      color: '#fff8de',
      emissive: '#ffdf8c',
      emissiveIntensity: 1.25,
      roughness: 0.2,
    })
  );
  bulb.position.y = -0.84;
  const rimGold = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 8, 22), palette.goldMat);
  rimGold.rotation.x = Math.PI / 2;
  rimGold.position.y = -0.89;
  pendant.add(ceilingCap, cord, shade, bulb, rimGold);

  return { hangingAccent: pendant };
}
