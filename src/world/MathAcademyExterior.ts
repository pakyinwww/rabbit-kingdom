import * as THREE from 'three';
import {
  getTerrainHeight,
  MATH_ACADEMY_CENTER,
  RING_ROAD,
} from './terrain';
import {
  createPlasterTexture,
  createRoofShingleTexture,
} from '../textures/proceduralTextures';
import type { CircleCollider } from './villageConstants';
import type { CottageDoorSpot } from './CottageVillage';

export interface MathAcademyExteriorController {
  doorPos: THREE.Vector3;
  courtyardSpots: THREE.Vector3[];
  update: (dt: number, elapsed: number) => void;
}

function createAcademySignTexture(): THREE.CanvasTexture {
  const w = 768;
  const h = 224;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Chalkboard green-teal wood sign background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#2d6373');
  grad.addColorStop(0.5, '#3b7a8c');
  grad.addColorStop(1, '#2b5868');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Warm wooden border
  ctx.strokeStyle = '#e7cfa0';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.strokeStyle = 'rgba(255, 250, 236, 0.45)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(24, 24, w - 48, h - 48);
  ctx.setLineDash([]);

  // Corner chalk math doodles
  ctx.fillStyle = 'rgba(255, 246, 200, 0.65)';
  ctx.font = 'bold 28px "Georgia", serif';
  ctx.textAlign = 'left';
  ctx.fillText('π?', 42, 64);
  ctx.fillText('÷', 46, h - 38);
  ctx.textAlign = 'right';
  ctx.fillText('×3', w - 42, 64);
  ctx.fillText('√🥕', w - 38, h - 38);

  // Main title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 64px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('蠢蠢數學學院', w / 2, h * 0.41);

  // Sub-line with iconic silly formula
  ctx.fillStyle = '#ffe596';
  ctx.font = 'bold 30px "Noto Sans TC", "Georgia", sans-serif';
  ctx.fillText('CHUN CHUN MATH ACADEMY · 1 + 1 = 3 🥕', w / 2, h * 0.76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createQuirkyClockTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#364d6b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 116, 0, Math.PI * 2);
  ctx.stroke();

  // Silly jumbled clock numerals!
  const labels = ['12', '1', '2', '3', '3', '5', '6', '?', '8', '9', '10', '🥕'];
  ctx.fillStyle = '#2d445c';
  ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const rx = cx + Math.cos(ang) * 88;
    const ry = cy + Math.sin(ang) * 88;
    ctx.fillStyle = labels[i] === '?' ? '#d95b43' : '#2d445c';
    ctx.fillText(labels[i], rx, ry);
  }

  // Tiny subtitle inside dial
  ctx.fillStyle = '#7b9bb0';
  ctx.font = 'bold 14px "Noto Sans TC", sans-serif';
  ctx.fillText('大智若愚鐘', cx, cy + 40);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNoticeBoardTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#254a3f';
  ctx.fillRect(0, 0, w, h);

  // Subtle chalk dust smudge
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(24, 24, w - 48, h - 48);

  ctx.strokeStyle = '#d4a66a';
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe58f';
  ctx.font = 'bold 40px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('📢 今日課表公告', w / 2, 68);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8f6ef';
  ctx.font = 'bold 30px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('1. 1 + 1 = 3 條紅蘿蔔 🥕', 48, 138);
  ctx.fillText('2. 數蝴蝶進階班 🦋', 48, 198);
  ctx.fillText('3. ……咦？第三堂係咩？', 48, 258);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#a8e6cf';
  ctx.font = 'bold 26px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('— 蠢蠢院長 親筆（大概） —', w / 2, 326);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPiPlaqueTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e7decb';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#5e7688';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2d445c';
  ctx.font = 'bold 42px "Georgia", "Noto Sans TC", sans-serif';
  ctx.fillText('π = 3.14159… 咦？', w / 2, h * 0.38);

  ctx.fillStyle = '#5c7585';
  ctx.font = 'bold 26px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('「大智若愚紀念碑」· 後面唔記得咗', w / 2, h * 0.74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHopscotchTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  const squares: Array<{ x: number; y: number; label: string; color: string }> = [
    { x: 78, y: 510, label: '1', color: '#ffd97d' },
    { x: 78, y: 405, label: '2', color: '#a8e6cf' },
    { x: 24, y: 300, label: '3', color: '#ffaaa5' },
    { x: 132, y: 300, label: '🥕', color: '#ffd3b6' },
    { x: 78, y: 195, label: '5', color: '#bae1ff' },
    { x: 24, y: 90, label: '?', color: '#e2c2ff' },
    { x: 132, y: 90, label: 'π', color: '#ffe599' },
  ];

  ctx.lineWidth = 7;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const sq of squares) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(sq.x, sq.y, 96, 94);
    ctx.strokeStyle = sq.color;
    ctx.strokeRect(sq.x, sq.y, 96, 94);
    ctx.fillStyle = sq.color;
    ctx.font = 'bold 44px "Noto Sans TC", sans-serif';
    ctx.fillText(sq.label, sq.x + 48, sq.y + 49);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrosswalkSignTexture(): THREE.CanvasTexture {
  const w = 320;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3b7a8c';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#fff6e0';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('蠢蠢數學學院 ↑', w / 2, h * 0.36);

  ctx.fillStyle = '#ffe596';
  ctx.font = 'bold 24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('小心兔仔數蝴蝶 🦋', w / 2, h * 0.72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBlueDaisy(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const petalMat = new THREE.MeshStandardMaterial({ color: '#7b9bb0', roughness: 0.7 });
  const centerMat = new THREE.MeshStandardMaterial({ color: '#e8c6be', roughness: 0.65 });
  const petalGeo = new THREE.SphereGeometry(0.09 * scale, 7, 6);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.scale.set(1.2, 0.45, 0.85);
    p.position.set(Math.cos(ang) * 0.11 * scale, 0, Math.sin(ang) * 0.11 * scale);
    p.rotation.y = -ang;
    g.add(p);
  }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 6), centerMat);
  c.scale.set(1, 0.65, 1);
  g.add(c);
  return g;
}

function createGiantPencilPillar(
  bodyColor: string,
  height: number
): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#e6c596', roughness: 0.82 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.62 });
  const leadMat = new THREE.MeshStandardMaterial({ color: '#2b3440', roughness: 0.5 });
  const ferruleMat = new THREE.MeshStandardMaterial({ color: '#d8b76a', roughness: 0.35, metalness: 0.55 });
  const eraserMat = new THREE.MeshStandardMaterial({ color: '#ee9ca7', roughness: 0.75 });

  // Stone base plinth
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.64, 0.36, 8),
    new THREE.MeshStandardMaterial({ color: '#d9d2c5', roughness: 0.9 })
  );
  base.position.y = 0.18;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Hexagonal pencil body
  const shaftH = height - 1.15;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, shaftH, 6), bodyMat);
  shaft.position.y = 0.36 + shaftH / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  // Metal ferrule near bottom
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.28, 12), ferruleMat);
  ferrule.position.y = 0.52;
  g.add(ferrule);

  // Pink eraser collar at base
  const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.22, 12), eraserMat);
  eraser.position.y = 0.36;
  g.add(eraser);

  // Sharpened wood cone top
  const coneY = 0.36 + shaftH;
  const woodCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 6), woodMat);
  woodCone.position.y = coneY + 0.36;
  woodCone.castShadow = true;
  g.add(woodCone);

  // Graphite tip
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), leadMat);
  tip.position.y = coneY + 0.66;
  g.add(tip);

  return g;
}

/**
 * Builds Chun Chun's Math Academy ("蠢蠢數學學院") directly north behind the Playground Park,
 * across the North Ring Road and through the gap between the north rabbit cottages.
 */
export function buildMathAcademyExterior(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  cottageDoors: CottageDoorSpot[],
  lampGlowMats: THREE.MeshStandardMaterial[],
  lampHaloMats: THREE.SpriteMaterial[],
  sharedLampGlowTexture: THREE.Texture
): MathAcademyExteriorController {
  const root = new THREE.Group();
  const cx = MATH_ACADEMY_CENTER.x;
  const cz = MATH_ACADEMY_CENTER.z;
  const baseY = getTerrainHeight(cx, cz);

  // =========================================================================
  // 1. North Ring Road Crosswalk (斑馬線) + Wayfinding Signpost
  // =========================================================================
  const roadZ = RING_ROAD.centerZ - RING_ROAD.radiusZ; // -65.0
  const roadY = getTerrainHeight(cx, roadZ);
  const crosswalkGroup = new THREE.Group();
  crosswalkGroup.position.set(cx, roadY + 0.055, roadZ);
  const stripeMat = new THREE.MeshStandardMaterial({
    color: '#fff9eb',
    roughness: 0.85,
  });
  for (let i = -3; i <= 3; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 4.4), stripeMat);
    stripe.position.set(i * 0.72, 0, 0);
    stripe.receiveShadow = true;
    crosswalkGroup.add(stripe);
  }
  root.add(crosswalkGroup);

  // Cute wayfinding signpost right on the north side of the crosswalk
  const signPostGroup = new THREE.Group();
  const spX = cx + 2.8;
  const spZ = roadZ - 3.6;
  signPostGroup.position.set(spX, getTerrainHeight(spX, spZ), spZ);
  const postWoodMat = new THREE.MeshStandardMaterial({ color: '#7a583b', roughness: 0.85 });
  const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.3, 8), postWoodMat);
  signPole.position.y = 1.15;
  signPole.castShadow = true;
  signPostGroup.add(signPole);

  const crosswalkBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.86, 0.1),
    new THREE.MeshStandardMaterial({ map: createCrosswalkSignTexture(), roughness: 0.7 })
  );
  crosswalkBoard.position.set(0, 2.05, 0);
  crosswalkBoard.rotation.z = 0.035;
  crosswalkBoard.castShadow = true;
  signPostGroup.add(crosswalkBoard);
  root.add(signPostGroup);
  colliders.push({ x: spX, z: spZ, radius: 0.45 });

  // =========================================================================
  // 2. Chalk-Doodled Stepping Tiles & Avenue Lamps Along the Long North Path
  // =========================================================================
  const tileColors = ['#f2e5ce', '#e6eff2', '#f5e1db', '#e9f2e4'];
  const tileStartZ = -69.4;
  const tileEndZ = cz + 11.4; // Right up to the Giant Pencil Entrance Arch
  const tileCount = 17;
  for (let i = 0; i < tileCount; i++) {
    const frac = tileCount > 1 ? i / (tileCount - 1) : 0;
    const tz = THREE.MathUtils.lerp(tileStartZ, tileEndZ, frac);
    const tx = cx + Math.sin(i * 1.15) * 0.28;
    const ty = getTerrainHeight(tx, tz);
    const tile = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.62, 0.06, 10),
      new THREE.MeshStandardMaterial({
        color: tileColors[i % tileColors.length],
        roughness: 0.9,
      })
    );
    tile.position.set(tx, ty + 0.025, tz);
    tile.receiveShadow = true;
    root.add(tile);
  }

  // Cute avenue lamp posts lining the scenic stretch past the residential houses
  const aveLampMetalMat = new THREE.MeshStandardMaterial({
    color: '#364d6b',
    roughness: 0.5,
    metalness: 0.4,
  });
  for (const az of [-82.5, -90.5]) {
    for (const side of [-1, 1]) {
      const lx = cx + side * 2.55;
      const ly = getTerrainHeight(lx, az);
      const lamp = new THREE.Group();
      lamp.position.set(lx, ly, az);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.75, 8), aveLampMetalMat);
      pole.position.y = 1.375;
      pole.castShadow = true;
      lamp.add(pole);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.2, 6), aveLampMetalMat);
      cap.position.y = 2.9;
      lamp.add(cap);

      const glowMat = new THREE.MeshStandardMaterial({
        color: '#fff1c9',
        emissive: '#ffcf6b',
        emissiveIntensity: 0.35,
        roughness: 0.3,
      });
      lampGlowMats.push(glowMat);
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), glowMat);
      lantern.position.y = 2.68;
      lamp.add(lantern);

      const haloMat = new THREE.SpriteMaterial({
        map: sharedLampGlowTexture,
        color: '#ffd985',
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      lampHaloMats.push(haloMat);
      const halo = new THREE.Sprite(haloMat);
      halo.position.y = 2.68;
      halo.scale.set(1.55, 1.55, 1);
      lamp.add(halo);

      root.add(lamp);
      colliders.push({ x: lx, z: az, radius: 0.4 });
    }
  }

  // =========================================================================
  // 3. Campus Courtyard Paving + Giant Pencil Entrance Arch (校門牌坊)
  // =========================================================================
  const campusGroup = new THREE.Group();
  campusGroup.position.set(cx, baseY, cz);
  root.add(campusGroup);

  // Warm sandstone courtyard plaza
  const plazaMat = new THREE.MeshStandardMaterial({
    color: '#e9dfd0',
    roughness: 0.92,
  });
  const courtyard = new THREE.Mesh(new THREE.CylinderGeometry(9.8, 10.1, 0.08, 32), plazaMat);
  courtyard.scale.set(1.08, 1, 0.95);
  courtyard.position.set(0, 0.03, 0.5);
  courtyard.receiveShadow = true;
  campusGroup.add(courtyard);

  // Decorative dusty-teal outer stone ring
  const ringBorder = new THREE.Mesh(
    new THREE.RingGeometry(9.35, 9.75, 36),
    new THREE.MeshStandardMaterial({ color: '#5c8a99', roughness: 0.88, side: THREE.DoubleSide })
  );
  ringBorder.rotation.x = -Math.PI / 2;
  ringBorder.scale.set(1.08, 0.95, 1);
  ringBorder.position.set(0, 0.075, 0.5);
  campusGroup.add(ringBorder);

  // Giant Pencil Gate Pillars at front of courtyard (local z = +10.2 -> world z = -81.3)
  const gateZ = 10.2;
  const leftPencil = createGiantPencilPillar('#3b7a8c', 4.7);
  leftPencil.position.set(-2.95, 0, gateZ);
  campusGroup.add(leftPencil);
  colliders.push({ x: cx - 2.95, z: cz + gateZ, radius: 0.72 });

  const rightPencil = createGiantPencilPillar('#e8a85a', 4.7);
  rightPencil.position.set(2.95, 0, gateZ);
  campusGroup.add(rightPencil);
  colliders.push({ x: cx + 2.95, z: cz + gateZ, radius: 0.72 });

  // Overhead wooden crossbeam + slightly tilted Academy Signboard
  const beamMat = new THREE.MeshStandardMaterial({ color: '#7a583b', roughness: 0.82 });
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 0.3), beamMat);
  crossBeam.position.set(0, 3.85, gateZ);
  crossBeam.castShadow = true;
  campusGroup.add(crossBeam);

  const signTex = createAcademySignTexture();
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 1.48, 0.16),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.65 })
  );
  signBoard.position.set(0, 4.32, gateZ + 0.05);
  signBoard.rotation.z = -0.025; // Playfully slightly tilted!
  signBoard.castShadow = true;
  campusGroup.add(signBoard);

  // Festive triangular buntings under the arch
  const flagColors = ['#7b9bb0', '#ffe082', '#f294a6', '#a8e6cf', '#e8c6be'];
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const fx = THREE.MathUtils.lerp(-2.4, 2.4, t);
    const sag = Math.sin(t * Math.PI) * 0.28;
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.34, 3),
      new THREE.MeshStandardMaterial({ color: flagColors[i % flagColors.length], roughness: 0.7 })
    );
    flag.rotation.x = Math.PI;
    flag.position.set(fx, 3.54 - sag, gateZ + 0.02);
    campusGroup.add(flag);
  }

  // =========================================================================
  // 4. Courtyard Props: Hopscotch, Giant π Statue, Noticeboard, Abacus, Benches, Lamps
  // =========================================================================
  // 4a. Pastel Chalk Hopscotch Court on front-left of courtyard
  const hopscotch = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 5.2),
    new THREE.MeshBasicMaterial({
      map: createHopscotchTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  hopscotch.rotation.x = -Math.PI / 2;
  hopscotch.position.set(-4.7, 0.09, 5.6);
  campusGroup.add(hopscotch);

  // 4b. Giant π Statue ("大智若愚紀念碑") on front-right of courtyard
  const piGroup = new THREE.Group();
  piGroup.position.set(5.4, 0, 5.2);
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#d7cfc0', roughness: 0.88 });
  const piMetalMat = new THREE.MeshStandardMaterial({
    color: '#3b7a8c',
    roughness: 0.42,
    metalness: 0.22,
  });
  const pedestalBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.34, 1.5), stoneMat);
  pedestalBase.position.y = 0.17;
  pedestalBase.castShadow = true;
  pedestalBase.receiveShadow = true;
  piGroup.add(pedestalBase);

  const pedestalMid = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 1.2), stoneMat);
  pedestalMid.position.y = 0.7;
  pedestalMid.castShadow = true;
  pedestalMid.receiveShadow = true;
  piGroup.add(pedestalMid);

  // Plaque on front of pedestal
  const piPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 0.48),
    new THREE.MeshStandardMaterial({ map: createPiPlaqueTexture(), roughness: 0.75 })
  );
  piPlaque.position.set(0, 0.72, 0.61);
  piGroup.add(piPlaque);

  // 3D Giant π symbol slightly tilted!
  const piSymbol = new THREE.Group();
  piSymbol.position.set(0, 1.06, 0);
  piSymbol.rotation.z = 0.04;
  const piTopBar = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.26, 0.32), piMetalMat);
  piTopBar.position.set(0, 1.72, 0);
  piTopBar.rotation.z = -0.04;
  piTopBar.castShadow = true;
  piSymbol.add(piTopBar);

  const piLeftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.75, 0.28), piMetalMat);
  piLeftLeg.position.set(-0.46, 0.86, 0);
  piLeftLeg.rotation.z = -0.07;
  piLeftLeg.castShadow = true;
  piSymbol.add(piLeftLeg);

  const piRightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.75, 0.28), piMetalMat);
  piRightLeg.position.set(0.44, 0.86, 0);
  piRightLeg.rotation.z = 0.04;
  piRightLeg.castShadow = true;
  piSymbol.add(piRightLeg);

  // Cute golden carrot perched on top of π!
  const miniCarrotBody = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.46, 8),
    new THREE.MeshStandardMaterial({ color: '#f08733', roughness: 0.65 })
  );
  miniCarrotBody.position.set(0.68, 2.02, 0);
  miniCarrotBody.rotation.z = -0.35;
  piSymbol.add(miniCarrotBody);
  const miniCarrotLeaf = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.2, 6),
    new THREE.MeshStandardMaterial({ color: '#5ea355', roughness: 0.75 })
  );
  miniCarrotLeaf.position.set(0.79, 2.26, 0);
  miniCarrotLeaf.rotation.z = Math.PI - 0.35;
  piSymbol.add(miniCarrotLeaf);

  piGroup.add(piSymbol);
  campusGroup.add(piGroup);
  colliders.push({ x: cx + 5.4, z: cz + 5.2, radius: 1.25 });

  // 4c. Outdoor Chalkboard Noticeboard (left of entrance steps)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-5.0, 0, 1.5);
  boardGroup.rotation.y = 0.32;
  const boardPostL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), beamMat);
  boardPostL.position.set(-0.95, 1.1, 0);
  boardPostL.castShadow = true;
  boardGroup.add(boardPostL);
  const boardPostR = boardPostL.clone();
  boardPostR.position.x = 0.95;
  boardGroup.add(boardPostR);

  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 1.55, 0.12),
    new THREE.MeshStandardMaterial({ map: createNoticeBoardTexture(), roughness: 0.75 })
  );
  boardFrame.position.set(0, 1.48, 0);
  boardFrame.castShadow = true;
  boardGroup.add(boardFrame);
  campusGroup.add(boardGroup);
  colliders.push({ x: cx - 5.0, z: cz + 1.5, radius: 1.15 });

  // 4d. Giant Decorative Wooden Abacus (right of entrance steps)
  const abacusGroup = new THREE.Group();
  abacusGroup.position.set(5.1, 0, 1.3);
  abacusGroup.rotation.y = -0.35;
  const abFrameMat = new THREE.MeshStandardMaterial({ color: '#8f623c', roughness: 0.8 });
  const abPostL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.15, 0.16), abFrameMat);
  abPostL.position.set(-1.0, 1.075, 0);
  abPostL.castShadow = true;
  abacusGroup.add(abPostL);
  const abPostR = abPostL.clone();
  abPostR.position.x = 1.0;
  abacusGroup.add(abPostR);
  const abTop = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.16, 0.18), abFrameMat);
  abTop.position.set(0, 2.08, 0);
  abacusGroup.add(abTop);
  const abBot = abTop.clone();
  abBot.position.y = 0.35;
  abacusGroup.add(abBot);

  const rodMat = new THREE.MeshStandardMaterial({ color: '#c9a675', roughness: 0.6 });
  const beadColors = ['#e87a6c', '#f2c95d', '#6fb7a8', '#7ca8d6', '#c599d6'];
  const beadGeo = new THREE.SphereGeometry(0.13, 10, 8);
  for (let r = 0; r < 4; r++) {
    const ry = 0.66 + r * 0.37;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 6), rodMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, ry, 0);
    abacusGroup.add(rod);

    const beadMat = new THREE.MeshStandardMaterial({
      color: beadColors[r % beadColors.length],
      roughness: 0.52,
    });
    const beadCount = 4 + (r % 2);
    for (let b = 0; b < beadCount; b++) {
      const bead = new THREE.Mesh(beadGeo, beadMat);
      bead.scale.set(0.85, 1.05, 1.05);
      const bx = b < 2 ? -0.72 + b * 0.25 : 0.28 + (b - 2) * 0.25;
      bead.position.set(bx, ry, 0);
      abacusGroup.add(bead);
    }
  }
  campusGroup.add(abacusGroup);
  colliders.push({ x: cx + 5.1, z: cz + 1.3, radius: 1.1 });

  // 4e. Two Cozy Campus Lamp Posts (glow at dusk/night)
  const lampMetalMat = new THREE.MeshStandardMaterial({ color: '#364d6b', roughness: 0.5, metalness: 0.4 });
  for (const lx of [-7.2, 7.2]) {
    const lz = 6.2;
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.1, 8), lampMetalMat);
    pole.position.y = 1.55;
    pole.castShadow = true;
    lamp.add(pole);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 6), lampMetalMat);
    cap.position.y = 3.28;
    lamp.add(cap);

    const glowMat = new THREE.MeshStandardMaterial({
      color: '#fff1c9',
      emissive: '#ffcf6b',
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    lampGlowMats.push(glowMat);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), glowMat);
    lantern.position.y = 3.04;
    lamp.add(lantern);

    const haloMat = new THREE.SpriteMaterial({
      map: sharedLampGlowTexture,
      color: '#ffd985',
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    lampHaloMats.push(haloMat);
    const halo = new THREE.Sprite(haloMat);
    halo.position.y = 3.04;
    halo.scale.set(1.8, 1.8, 1);
    lamp.add(halo);

    campusGroup.add(lamp);
    colliders.push({ x: cx + lx, z: cz + lz, radius: 0.45 });
  }

  // =========================================================================
  // 5. Main Academy Building (歐陸小書院 + 歪歪大智若愚鐘樓)
  // =========================================================================
  const bldgGroup = new THREE.Group();
  const bldgLocalZ = -3.8; // world z = -95.3
  bldgGroup.position.set(0, 0, bldgLocalZ);
  campusGroup.add(bldgGroup);

  const wallTex = createPlasterTexture('#f4ece0');
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.88 });
  const roofTex = createRoofShingleTexture('#3b7a8c');
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#364d6b', roughness: 0.72 });
  const creamTrimMat = new THREE.MeshStandardMaterial({ color: '#f7f1e6', roughness: 0.8 });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#785236', roughness: 0.75 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#e2bd66', roughness: 0.35, metalness: 0.6 });
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff3d1',
    emissive: '#ffcf75',
    emissiveIntensity: 0.32,
    roughness: 0.25,
  });
  lampGlowMats.push(windowGlowMat);

  // Stone foundation plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.46, 6.9), stoneMat);
  plinth.position.y = 0.23;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  bldgGroup.add(plinth);

  // Main academic hall body
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(11.2, 4.3, 6.2), wallMat);
  mainBody.position.y = 0.46 + 2.15;
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  bldgGroup.add(mainBody);

  // Corner pilasters in denim blue
  for (const px of [-5.55, 5.55]) {
    for (const pz of [-3.05, 3.05]) {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.4, 0.36), trimMat);
      pilaster.position.set(px, 2.66, pz);
      bldgGroup.add(pilaster);
    }
  }

  // Horizontal cornice band
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(11.7, 0.26, 6.7), creamTrimMat);
  cornice.position.y = 4.78;
  bldgGroup.add(cornice);

  // Pitched gable roof (two angled slopes + gable triangles)
  const slopeGeo = new THREE.BoxGeometry(12.2, 0.26, 4.25);
  const frontSlope = new THREE.Mesh(slopeGeo, roofMat);
  frontSlope.position.set(0, 5.85, 1.72);
  frontSlope.rotation.x = 0.52;
  frontSlope.castShadow = true;
  bldgGroup.add(frontSlope);

  const backSlope = new THREE.Mesh(slopeGeo, roofMat);
  backSlope.position.set(0, 5.85, -1.72);
  backSlope.rotation.x = -0.52;
  backSlope.castShadow = true;
  bldgGroup.add(backSlope);

  // Ridge beam
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.32, 0.36), trimMat);
  ridge.position.set(0, 6.82, 0);
  bldgGroup.add(ridge);

  // Side gable end walls
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-3.1, 0);
  gableShape.lineTo(3.1, 0);
  gableShape.lineTo(0, 2.02);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.22, bevelEnabled: false });
  for (const side of [-1, 1]) {
    const gable = new THREE.Mesh(gableGeo, wallMat);
    gable.rotation.y = Math.PI / 2;
    gable.position.set(side * 5.49 - (side > 0 ? 0.11 : 0.11), 4.76, 0);
    bldgGroup.add(gable);
  }

  // Front entrance portico (two cream columns + pediment roof + steps)
  const porticoRoof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.05, 4), roofMat);
  porticoRoof.rotation.y = Math.PI / 4;
  porticoRoof.scale.set(1.2, 1, 0.72);
  porticoRoof.position.set(0, 4.35, 3.85);
  porticoRoof.castShadow = true;
  bldgGroup.add(porticoRoof);

  for (const colX of [-1.55, 1.55]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.45, 10), creamTrimMat);
    col.position.set(colX, 2.18, 4.32);
    col.castShadow = true;
    bldgGroup.add(col);
  }

  // Front steps
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.22, 1.15), stoneMat);
  step1.position.set(0, 0.11, 3.95);
  step1.receiveShadow = true;
  bldgGroup.add(step1);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.22, 0.75), stoneMat);
  step2.position.set(0, 0.33, 3.65);
  step2.receiveShadow = true;
  bldgGroup.add(step2);

  // Double wooden doors + brass knobs
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.75, 0.22), trimMat);
  doorFrame.position.set(0, 1.83, 3.06);
  bldgGroup.add(doorFrame);

  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.94, 2.55, 0.14), doorMat);
    leaf.position.set(side * 0.49, 1.78, 3.14);
    bldgGroup.add(leaf);

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), brassMat);
    knob.position.set(side * 0.12, 1.65, 3.24);
    bldgGroup.add(knob);
  }

  // Arched classroom windows on both sides of the door + blue daisy flower boxes
  for (const wx of [-3.65, 3.65]) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.85, 0.18), trimMat);
    winFrame.position.set(wx, 2.55, 3.08);
    bldgGroup.add(winFrame);

    const winPane = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.6, 0.08), windowGlowMat);
    winPane.position.set(wx, 2.55, 3.14);
    bldgGroup.add(winPane);

    // Cross mullions
    const mV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.12), creamTrimMat);
    mV.position.set(wx, 2.55, 3.17);
    bldgGroup.add(mV);
    const mH = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.12), creamTrimMat);
    mH.position.set(wx, 2.55, 3.17);
    bldgGroup.add(mH);

    // Flower box with Chun Chun's signature blue daisies!
    const fbox = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.28, 0.36), beamMat);
    fbox.position.set(wx, 1.5, 3.28);
    bldgGroup.add(fbox);
    for (let f = -2; f <= 2; f++) {
      const daisy = createBlueDaisy(0.85);
      daisy.position.set(wx + f * 0.34, 1.72, 3.32);
      daisy.rotation.x = 0.25;
      bldgGroup.add(daisy);
    }
  }

  // =========================================================================
  // 6. Quirky Rooftop Clock Tower (歪歪大智若愚鐘樓)
  // =========================================================================
  const towerGroup = new THREE.Group();
  towerGroup.position.set(0, 6.65, 0.25);
  bldgGroup.add(towerGroup);

  const towerBase = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.25, 2.45), wallMat);
  towerBase.position.y = 1.125;
  towerBase.castShadow = true;
  towerGroup.add(towerBase);

  const towerTrim = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.22, 2.68), creamTrimMat);
  towerTrim.position.y = 2.28;
  towerGroup.add(towerTrim);

  const towerSpire = new THREE.Mesh(new THREE.ConeGeometry(1.95, 2.05, 4), roofMat);
  towerSpire.rotation.y = Math.PI / 4;
  towerSpire.position.y = 3.38;
  towerSpire.castShadow = true;
  towerGroup.add(towerSpire);

  // Golden star / chalk spire finial
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), brassMat);
  finial.position.y = 4.55;
  towerGroup.add(finial);

  // Clock dial facing South (+Z)
  const clockDial = new THREE.Mesh(
    new THREE.CircleGeometry(0.88, 24),
    new THREE.MeshStandardMaterial({ map: createQuirkyClockTexture(), roughness: 0.55 })
  );
  clockDial.position.set(0, 1.18, 1.245);
  towerGroup.add(clockDial);

  // Animated quirky clock hands!
  const clockCenter = new THREE.Group();
  clockCenter.position.set(0, 1.18, 1.27);
  towerGroup.add(clockCenter);

  const handMat = new THREE.MeshStandardMaterial({ color: '#2b3a4a', roughness: 0.4 });
  const redHandMat = new THREE.MeshStandardMaterial({ color: '#d95b43', roughness: 0.4 });

  const hourHandPivot = new THREE.Group();
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.04), handMat);
  hourHand.position.y = 0.2;
  hourHandPivot.add(hourHand);
  clockCenter.add(hourHandPivot);

  const minuteHandPivot = new THREE.Group();
  const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.68, 0.04), redHandMat);
  minuteHand.position.y = 0.3;
  minuteHandPivot.add(minuteHand);
  clockCenter.add(minuteHandPivot);

  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 10), brassMat);
  centerPin.rotation.x = Math.PI / 2;
  clockCenter.add(centerPin);

  // Building footprint colliders (row of circles covering the 11.4 x 6.6 hall cleanly)
  const bldgWorldZ = cz + bldgLocalZ;
  colliders.push({ x: cx - 3.6, z: bldgWorldZ, radius: 3.35 });
  colliders.push({ x: cx, z: bldgWorldZ - 0.3, radius: 3.45 });
  colliders.push({ x: cx + 3.6, z: bldgWorldZ, radius: 3.35 });

  // Register interactive front door (faces South, +Z -> rotY = 0)
  const doorPos = new THREE.Vector3(cx, baseY, bldgWorldZ + 4.95);
  cottageDoors.push({
    pos: doorPos.clone(),
    rotY: 0,
    hasBed: false,
    kind: 'mathAcademy',
  });

  // Cozy courtyard spots where bunnies can hang out or daydream
  const courtyardSpots: THREE.Vector3[] = [
    new THREE.Vector3(cx - 2.4, baseY, cz + 4.6),
    new THREE.Vector3(cx + 2.6, baseY, cz + 4.8),
    new THREE.Vector3(cx - 4.2, baseY, cz + 3.2),
    new THREE.Vector3(cx + 3.8, baseY, cz + 2.8),
  ];

  parent.add(root);

  return {
    doorPos,
    courtyardSpots,
    update: (_dt: number, elapsed: number) => {
      // Minute hand drifts playfully backwards, hour hand wobbles like Chun Chun thinking!
      minuteHandPivot.rotation.z = elapsed * 0.55;
      hourHandPivot.rotation.z = Math.sin(elapsed * 0.7) * 1.15 - 0.5;
      finial.rotation.y = elapsed * 0.9;
    },
  };
}
