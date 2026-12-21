import * as THREE from 'three';
import { createFabricMaterial, IS_MOBILE } from '../config/performance';
import type { CircleCollider } from './CottageVillage';

export interface ChapelInterior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  doorPos: THREE.Vector3;
  isOnExitMat: (pos: THREE.Vector3) => boolean;
  statueSpot: THREE.Vector3;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  triggerBlessing: () => void;
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

function createMarbleFloorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8f2e8';
  ctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const step = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const even = (x + y) % 2 === 0;
      ctx.fillStyle = even ? '#fbf7f0' : '#f2e8da';
      ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);

      // Subtle warm marble vein
      ctx.strokeStyle = 'rgba(205, 184, 152, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x * step + 8, y * step + step * 0.35);
      ctx.quadraticCurveTo(
        x * step + step * 0.5,
        y * step + step * 0.6,
        x * step + step - 8,
        y * step + step * 0.42
      );
      ctx.stroke();
    }
  }

  // Soft gold-beige grout lines
  ctx.strokeStyle = '#dfd0b8';
  ctx.lineWidth = 2;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoseWindowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Warm radiant radial backdrop
  const bg = ctx.createRadialGradient(cx, cy, 8, cx, cy, cx);
  bg.addColorStop(0, '#fffdf0');
  bg.addColorStop(0.35, '#ffe7a8');
  bg.addColorStop(0.7, '#f8b9ce');
  bg.addColorStop(1, '#a9c7ee');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // 12 stained-glass petals
  const petalColors = ['#ffd97d', '#ffb5c8', '#b8dcff', '#ffe8a8', '#f7c5e8', '#c6eadb'];
  const count = 12;
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2;
    const a1 = ((i + 1) / count) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;

    ctx.fillStyle = petalColors[i % petalColors.length];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, cx * 0.9, a0, a1);
    ctx.closePath();
    ctx.fill();

    // Inner scalloped petal highlight
    ctx.fillStyle = 'rgba(255, 252, 240, 0.45)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(am) * 68, cy + Math.sin(am) * 68, 19, 0, Math.PI * 2);
    ctx.fill();

    // Golden lead line
    ctx.strokeStyle = '#d9ae4c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * cx, cy + Math.sin(a0) * cy);
    ctx.stroke();
  }

  // Concentric golden rings
  for (const r of [34, 78, 114]) {
    ctx.strokeStyle = '#d9ae4c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Bright center sun/star medallion
  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.arc(cx, cy, 31, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffd56b';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = i % 2 === 0 ? 22 : 9;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowParticleSprite(symbol: 'star' | 'heart'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  const cx = 48;
  const cy = 48;

  if (symbol === 'star') {
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 40);
    grad.addColorStop(0, 'rgba(255, 252, 224, 1)');
    grad.addColorStop(0.45, 'rgba(255, 221, 118, 0.85)');
    grad.addColorStop(1, 'rgba(255, 221, 118, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 40, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffdf2';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? 28 : 9;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 42);
    grad.addColorStop(0, 'rgba(255, 195, 215, 0.95)');
    grad.addColorStop(0.6, 'rgba(255, 148, 184, 0.45)');
    grad.addColorStop(1, 'rgba(255, 148, 184, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff9bb8';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 20);
    ctx.bezierCurveTo(cx - 28, cy + 2, cx - 26, cy - 22, cx - 10, cy - 22);
    ctx.bezierCurveTo(cx - 2, cy - 22, cx, cy - 12, cx, cy - 10);
    ctx.bezierCurveTo(cx, cy - 12, cx + 2, cy - 22, cx + 10, cy - 22);
    ctx.bezierCurveTo(cx + 26, cy - 22, cx + 28, cy + 2, cx, cy + 20);
    ctx.closePath();
    ctx.fill();
  }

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

interface AngelStatueRefs {
  group: THREE.Group;
  halo: THREE.Mesh;
  haloMat: THREE.MeshStandardMaterial;
  heart: THREE.Mesh;
  heartMat: THREE.MeshStandardMaterial;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
}

/**
 * Builds the centerpiece Cute Guardian Angel Bunny Statue (可愛守護天使小兔雕像)
 * in warm ivory porcelain/marble with champagne-gold accents, feathered wings,
 * floating halo, gentle smiling eyes, and a glowing heart cradled in its paws.
 */
function buildGuardianAngelBunnyStatue(): AngelStatueRefs {
  const group = new THREE.Group();

  const marbleMat = new THREE.MeshStandardMaterial({
    color: '#fffcf7',
    roughness: 0.38,
    metalness: 0.04,
  });
  const softIvoryMat = new THREE.MeshStandardMaterial({
    color: '#f9f1e4',
    roughness: 0.42,
    metalness: 0.05,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f2ca5c',
    metalness: 0.58,
    roughness: 0.28,
  });
  const blushMat = new THREE.MeshStandardMaterial({
    color: '#f7c8d4',
    roughness: 0.55,
  });
  const eyeSmileMat = new THREE.MeshStandardMaterial({
    color: '#8f6b48',
    roughness: 0.45,
    metalness: 0.2,
  });
  const haloMat = new THREE.MeshStandardMaterial({
    color: '#ffe587',
    emissive: '#ffcf54',
    emissiveIntensity: 0.85,
    metalness: 0.45,
    roughness: 0.22,
  });
  const heartMat = new THREE.MeshStandardMaterial({
    color: '#ffb6c9',
    emissive: '#ff96b4',
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.12,
  });

  // --- Ornate Round Pedestal Base ---
  const baseBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.05, 0.22, 24), softIvoryMat);
  baseBottom.position.y = 0.11;
  baseBottom.castShadow = true;
  baseBottom.receiveShadow = true;
  group.add(baseBottom);

  const baseMid = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.52, 24), marbleMat);
  baseMid.position.y = 0.48;
  baseMid.castShadow = true;
  baseMid.receiveShadow = true;
  group.add(baseMid);

  const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.78, 0.14, 24), softIvoryMat);
  baseCap.position.y = 0.81;
  baseCap.castShadow = true;
  baseCap.receiveShadow = true;
  group.add(baseCap);

  const baseGoldRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.032, 10, 32), goldMat);
  baseGoldRing.rotation.x = Math.PI / 2;
  baseGoldRing.position.y = 0.84;
  group.add(baseGoldRing);

  // Ring of pastel roses around the pedestal base
  const roseColors = ['#f6a5ba', '#fff5f7', '#ffd6e2', '#ffe9b8'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rose = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 8),
      new THREE.MeshStandardMaterial({ color: roseColors[i % roseColors.length], roughness: 0.72 })
    );
    rose.position.set(Math.cos(a) * 0.94, 0.24, Math.sin(a) * 0.94);
    group.add(rose);
  }

  // --- Statue Body Root (sits atop pedestal at y = 0.88) ---
  const bunny = new THREE.Group();
  bunny.position.y = 0.88;
  group.add(bunny);

  // Flowing angel gown / robe (cute flared silhouette)
  const robeLower = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.62, 0.95, 24), marbleMat);
  robeLower.position.y = 0.475;
  robeLower.castShadow = true;
  robeLower.receiveShadow = true;
  bunny.add(robeLower);

  const robeHem = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.032, 10, 32), goldMat);
  robeHem.rotation.x = Math.PI / 2;
  robeHem.position.y = 0.03;
  bunny.add(robeHem);

  // Plump upper torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 18), marbleMat);
  torso.scale.set(1.0, 1.08, 0.94);
  torso.position.y = 1.02;
  torso.castShadow = true;
  bunny.add(torso);

  // Champagne-gold waist sash + tiny front bow
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.035, 10, 28), goldMat);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 0.88;
  bunny.add(sash);

  // Cute round head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 20), marbleMat);
  head.scale.set(1.06, 0.98, 1.0);
  head.position.set(0, 1.66, 0.03);
  head.castShadow = true;
  bunny.add(head);

  // Soft blush cheeks
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), blushMat);
    cheek.scale.set(1.25, 0.72, 0.45);
    cheek.position.set(side * 0.24, 1.56, 0.41);
    bunny.add(cheek);
  }

  // Serene closed smiling eyes (gentle curved arcs)
  for (const side of [-1, 1]) {
    const eyeArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.015, 8, 16, Math.PI),
      eyeSmileMat
    );
    eyeArc.position.set(side * 0.16, 1.66, 0.45);
    eyeArc.rotation.z = 0; // Happy upward '^' closed-eye smile
    eyeArc.rotation.y = side * 0.22;
    bunny.add(eyeArc);
  }

  // Tiny cute nose & gentle smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), blushMat);
  nose.scale.set(1.2, 0.85, 0.8);
  nose.position.set(0, 1.61, 0.49);
  bunny.add(nose);

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.011, 8, 14, Math.PI),
    eyeSmileMat
  );
  smile.position.set(0, 1.56, 0.475);
  smile.rotation.z = Math.PI;
  bunny.add(smile);

  // Long adorable bunny ears tilted gently outward/back
  for (const side of [-1, 1]) {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.21, 2.02, -0.02);
    earGroup.rotation.z = -side * 0.26;
    earGroup.rotation.x = -0.18;

    const outerEar = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.48, 8, 14), marbleMat);
    outerEar.scale.set(1.0, 1.0, 0.62);
    outerEar.position.y = 0.28;
    outerEar.castShadow = true;
    earGroup.add(outerEar);

    const innerEar = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.36, 6, 10), blushMat);
    innerEar.scale.set(1.0, 1.0, 0.42);
    innerEar.position.set(0, 0.26, 0.045);
    earGroup.add(innerEar);

    bunny.add(earGroup);
  }

  // Cute arms & paws cradled together in front of chest
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.28, 8, 12), marbleMat);
    arm.position.set(side * 0.28, 1.08, 0.26);
    arm.rotation.z = side * 0.62;
    arm.rotation.x = 0.68;
    arm.castShadow = true;
    bunny.add(arm);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), marbleMat);
    paw.position.set(side * 0.14, 1.03, 0.44);
    bunny.add(paw);
  }

  // Glowing 3D Heart cradled in its paws
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.14);
  heartShape.bezierCurveTo(-0.22, 0.02, -0.22, 0.2, -0.09, 0.2);
  heartShape.bezierCurveTo(-0.02, 0.2, 0, 0.12, 0, 0.1);
  heartShape.bezierCurveTo(0, 0.12, 0.02, 0.2, 0.09, 0.2);
  heartShape.bezierCurveTo(0.22, 0.2, 0.22, 0.02, 0, -0.14);
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  heartGeo.center();
  const heart = new THREE.Mesh(heartGeo, heartMat);
  heart.position.set(0, 1.12, 0.5);
  heart.scale.setScalar(0.92);
  bunny.add(heart);

  // --- Sculpted Feathered Angel Wings (Left & Right) ---
  const createWing = (side: -1 | 1): THREE.Group => {
    const wing = new THREE.Group();
    wing.position.set(side * 0.24, 1.18, -0.26);

    const feathers: Array<{ x: number; y: number; rz: number; len: number; r: number }> = [
      { x: 0.24, y: 0.28, rz: -0.68, len: 0.52, r: 0.095 },
      { x: 0.36, y: 0.12, rz: -0.92, len: 0.56, r: 0.09 },
      { x: 0.34, y: -0.08, rz: -1.12, len: 0.46, r: 0.082 },
      { x: 0.25, y: -0.24, rz: -1.28, len: 0.36, r: 0.074 },
      { x: 0.16, y: 0.08, rz: -0.55, len: 0.34, r: 0.085 },
    ];
    for (const f of feathers) {
      const feather = new THREE.Mesh(
        new THREE.CapsuleGeometry(f.r, f.len, 6, 10),
        marbleMat
      );
      feather.scale.set(1.0, 1.0, 0.36);
      feather.position.set(side * f.x, f.y, -0.06);
      feather.rotation.z = side * f.rz;
      feather.rotation.y = -side * 0.28;
      feather.castShadow = true;
      wing.add(feather);
    }
    return wing;
  };

  const leftWing = createWing(-1);
  const rightWing = createWing(1);
  bunny.add(leftWing, rightWing);

  // --- Floating Glowing Golden Halo above the bunny ears ---
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.036, 12, 32), haloMat);
  halo.rotation.x = Math.PI / 2 - 0.12;
  halo.position.set(0, 2.74, -0.02);
  bunny.add(halo);

  return { group, halo, haloMat, heart, heartMat, leftWing, rightWing };
}

/**
 * Builds the romantic storybook Wedding Chapel interior with wooden pews,
 * stained-glass rose window, glowing candles, floral arrangements, and the
 * Cute Guardian Angel Bunny Statue (可愛守護天使小兔雕像) on the altar!
 */
export function buildChapelInterior(): ChapelInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 11.4;
  const roomD = 12.8;
  const roomH = 6.2;

  const colliders: CircleCollider[] = [];

  // --- Materials ---
  const floorMat = new THREE.MeshStandardMaterial({
    map: createMarbleFloorTexture(),
    roughness: 0.45,
    metalness: 0.05,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: '#fffaf2',
    roughness: 0.9,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#efe3cf',
    roughness: 0.78,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: '#b47f52',
    roughness: 0.76,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f0c75a',
    metalness: 0.56,
    roughness: 0.3,
  });
  const carpetMat = createFabricMaterial({
    color: '#cc3d4d',
    roughness: 0.88,
    sheen: 0.35,
    sheenColor: new THREE.Color('#ff9aa6'),
  });
  const cushionMat = createFabricMaterial({
    color: '#fff6ea',
    roughness: 0.85,
    sheen: 0.4,
    sheenColor: new THREE.Color('#ffffff'),
  });
  const sideGlassMat = new THREE.MeshStandardMaterial({
    color: '#fff2d0',
    emissive: '#ffd584',
    emissiveIntensity: 0.72,
    roughness: 0.18,
  });

  // --- Floor & Sanctuary Walls (open south side + camera-aware cutaway for smooth camera view) ---
  const floor = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.24, roomD), floorMat);
  floor.position.y = -0.12;
  floor.receiveShadow = true;
  root.add(floor);

  const backWallGroup = new THREE.Group();
  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  root.add(backWallGroup, leftWallGroup, rightWallGroup);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.28), wallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWall.receiveShadow = true;
  backWallGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, roomH, roomD), wallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWall.receiveShadow = true;
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, roomH, roomD), wallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWall.receiveShadow = true;
  rightWallGroup.add(rightWall);

  // Decorative cream pilasters & baseboard trim
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.36, 0.34), trimMat);
  backTrim.position.set(0, 0.18, -roomD / 2 + 0.03);
  backWallGroup.add(backTrim);

  for (const side of [-1, 1]) {
    const sideGroup = side < 0 ? leftWallGroup : rightWallGroup;
    const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, roomD), trimMat);
    sideTrim.position.set(side * (roomW / 2 - 0.03), 0.18, 0);
    sideGroup.add(sideTrim);

    for (const pz of [-4.6, -1.5, 1.6, 4.7]) {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.38, roomH, 0.42), trimMat);
      pilaster.position.set(side * (roomW / 2 - 0.16), roomH / 2, pz);
      pilaster.receiveShadow = true;
      sideGroup.add(pilaster);
    }

    // 3 glowing arched stained-glass windows along each side wall
    for (const wz of [-3.05, 0.05, 3.15]) {
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.45, 1.38), goldMat);
      wFrame.position.set(side * (roomW / 2 - 0.14), 3.1, wz);
      sideGroup.add(wFrame);

      const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.25, 1.18), sideGlassMat);
      wGlass.position.set(side * (roomW / 2 - 0.15), 3.1, wz);
      sideGroup.add(wGlass);

      const archTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.59, 0.59, 0.18, 16, 1, false, 0, Math.PI),
        sideGlassMat
      );
      archTop.rotation.z = Math.PI / 2;
      archTop.rotation.y = side === -1 ? 0 : Math.PI;
      archTop.position.set(side * (roomW / 2 - 0.15), 4.22, wz);
      sideGroup.add(archTop);
    }
  }

  // --- Large Glowing Stained-Glass Rose Window behind the Altar ---
  const roseTex = createRoseWindowTexture();
  const roseMat = new THREE.MeshStandardMaterial({
    map: roseTex,
    emissiveMap: roseTex,
    emissive: new THREE.Color('#ffefc4'),
    emissiveIntensity: 0.72,
    roughness: 0.18,
  });
  const roseWindow = new THREE.Mesh(new THREE.CircleGeometry(1.65, 32), roseMat);
  roseWindow.position.set(0, 4.15, -roomD / 2 + 0.18);
  backWallGroup.add(roseWindow);

  const roseFrame = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.11, 12, 36), goldMat);
  roseFrame.position.set(0, 4.15, -roomD / 2 + 0.2);
  backWallGroup.add(roseFrame);

  // --- Central Red Wedding Carpet Runner with Gold Trim ---
  const carpetLen = 9.0;
  const carpetW = 2.05;
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(carpetW, 0.04, carpetLen), carpetMat);
  carpet.position.set(0, 0.02, 1.45);
  carpet.receiveShadow = true;
  root.add(carpet);

  for (const side of [-1, 1]) {
    const cTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, carpetLen), goldMat);
    cTrim.position.set(side * (carpetW / 2 - 0.06), 0.022, 1.45);
    root.add(cTrim);
  }

  // --- Raised Two-Tier Marble Altar Dais ---
  const dais1 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.18, 3.6), trimMat);
  dais1.position.set(0, 0.09, -4.35);
  dais1.receiveShadow = true;
  root.add(dais1);

  const dais2 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 2.7), wallMat);
  dais2.position.set(0, 0.27, -4.55);
  dais2.receiveShadow = true;
  root.add(dais2);

  // --- Centerpiece Cute Guardian Angel Bunny Statue ---
  const statue = buildGuardianAngelBunnyStatue();
  statue.group.position.set(0, 0.36, -4.55);
  root.add(statue.group);
  colliders.push({ x: 0, z: -4.55, radius: 1.25, height: 4.0 });

  // --- Flanking Golden Candelabras & Floral Pillars on the Altar ---
  const candleFlames: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const flameMat = new THREE.MeshStandardMaterial({
    color: '#fff6c7',
    emissive: '#ffb84d',
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });

  for (const side of [-1, 1]) {
    const standX = side * 1.95;
    const standZ = -4.25;
    const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.12, 14), goldMat);
    standBase.position.set(standX, 0.24, standZ);
    root.add(standBase);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.25, 10), goldMat);
    pole.position.set(standX, 0.9, standZ);
    root.add(pole);

    for (const [ox, oy] of [
      [-0.22, 0],
      [0, 0.12],
      [0.22, 0],
    ]) {
      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.28, 10),
        wallMat
      );
      candle.position.set(standX + ox, 1.62 + oy, standZ);
      root.add(candle);

      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), flameMat);
      flame.scale.set(0.75, 1.45, 0.75);
      flame.position.set(standX + ox, 1.81 + oy, standZ);
      root.add(flame);
      candleFlames.push({ mesh: flame, phase: side * 1.7 + ox * 9 });
    }
    colliders.push({ x: standX, z: standZ, radius: 0.42, height: 2.0 });
  }

  // --- Cozy Wooden Pews (3 rows on left & right of the red carpet) ---
  const rosePewColors = ['#f6a2b8', '#fff5f8', '#ffd8e4'];
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      const px = side * 3.15;
      const pz = -1.15 + row * 2.05;
      const pew = new THREE.Group();
      pew.position.set(px, 0, pz);

      // Seat bench
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 0.62), woodMat);
      seat.position.y = 0.52;
      seat.castShadow = true;
      seat.receiveShadow = true;
      pew.add(seat);

      // Soft cream cushion
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.07, 0.52), cushionMat);
      cushion.position.set(0, 0.61, 0.02);
      pew.add(cushion);

      // Backrest (facing the altar)
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.68, 0.11), woodMat);
      back.position.set(0, 0.88, 0.28);
      back.castShadow = true;
      pew.add(back);

      // Side legs
      for (const lx of [-1.22, 1.22]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.58), woodMat);
        leg.position.set(lx, 0.28, 0);
        pew.add(leg);
      }

      // Small wedding rose bouquet on the aisle end of each pew
      const bouquet = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshStandardMaterial({
          color: rosePewColors[row % rosePewColors.length],
          roughness: 0.78,
        })
      );
      bouquet.position.set(-side * 1.32, 0.92, 0.24);
      pew.add(bouquet);

      root.add(pew);

      // Two circle colliders covering the pew width cleanly
      colliders.push({ x: px - 0.68, z: pz, radius: 0.56, height: 1.2 });
      colliders.push({ x: px + 0.68, z: pz, radius: 0.56, height: 1.2 });
    }
  }

  // --- Sanctuary Lighting ---
  const roomAmbient = new THREE.HemisphereLight('#fffaf0', '#e4ccb0', 1.05);
  root.add(roomAmbient);

  const altarLight = new THREE.PointLight('#ffe2a8', 2.8, 20, 1.3);
  altarLight.position.set(0, 4.6, -2.8);
  altarLight.castShadow = !IS_MOBILE;
  root.add(altarLight);

  const roseFillLight = new THREE.PointLight('#ffd4e6', 1.25, 14, 1.4);
  roseFillLight.position.set(0, 3.6, -5.2);
  root.add(roseFillLight);

  // --- Ambient Floating Golden Motes around the Angel Statue ---
  const ambientMotes: Array<{
    sprite: THREE.Sprite;
    angle: number;
    radius: number;
    phase: number;
    speed: number;
  }> = [];
  for (let i = 0; i < 8; i++) {
    const sp = createGlowParticleSprite(i % 3 === 0 ? 'heart' : 'star');
    root.add(sp);
    ambientMotes.push({
      sprite: sp,
      angle: (i / 8) * Math.PI * 2,
      radius: 0.9 + (i % 3) * 0.35,
      phase: i / 8,
      speed: 0.24 + (i % 3) * 0.05,
    });
  }

  // --- Joyful Blessing Burst Particles ---
  const burstParticles: Array<{
    sprite: THREE.Sprite;
    vel: THREE.Vector3;
    life: number;
    maxLife: number;
  }> = [];
  for (let i = 0; i < 14; i++) {
    const sp = createGlowParticleSprite(i % 2 === 0 ? 'star' : 'heart');
    sp.visible = false;
    root.add(sp);
    burstParticles.push({
      sprite: sp,
      vel: new THREE.Vector3(),
      life: 0,
      maxLife: 1.6,
    });
  }

  let blessingGlow = 0;

  // --- South Entrance / Exit Doormat ---
  const doorMatW = 1.9;
  const doorMatD = 0.9;
  const doorPos = new THREE.Vector3(0, 0, roomD / 2 - 0.85);
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(doorMatW, 0.05, doorMatD),
    new THREE.MeshStandardMaterial({ color: '#d4a36a', roughness: 0.92 })
  );
  doormat.position.set(doorPos.x, 0.026, doorPos.z);
  doormat.receiveShadow = true;
  root.add(doormat);

  const statueSpot = new THREE.Vector3(0, 0, -2.55);

  return {
    root,
    spawnPos: new THREE.Vector3(0, 0, 4.3),
    doorPos,
    isOnExitMat(pos: THREE.Vector3) {
      return (
        Math.abs(pos.x - doorPos.x) <= doorMatW / 2 + 0.15 &&
        Math.abs(pos.z - doorPos.z) <= doorMatD / 2 + 0.15
      );
    },
    statueSpot,
    roomHalfW: roomW / 2 - 0.75,
    roomHalfD: roomD / 2 - 0.75,
    colliders,
    triggerBlessing() {
      blessingGlow = 1.0;
      for (let i = 0; i < burstParticles.length; i++) {
        const bp = burstParticles[i];
        const a = (i / burstParticles.length) * Math.PI * 2 + Math.random() * 0.25;
        const r = 0.35 + Math.random() * 0.45;
        bp.sprite.visible = true;
        bp.sprite.position.set(
          Math.cos(a) * r,
          2.1 + Math.random() * 0.8,
          -4.45 + Math.sin(a) * r
        );
        bp.vel.set(
          Math.cos(a) * (0.9 + Math.random() * 0.7),
          1.25 + Math.random() * 0.9,
          Math.sin(a) * (0.9 + Math.random() * 0.7) + 0.4
        );
        bp.life = 0;
        bp.maxLife = 1.45 + Math.random() * 0.65;
      }
    },
    update(dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
      // Automatic camera-aware cutaway walls so orbiting behind any wall never blocks the view
      if (cameraPos) {
        leftWallGroup.visible = cameraPos.x >= -roomW / 2 + 1.05;
        rightWallGroup.visible = cameraPos.x <= roomW / 2 - 1.05;
        backWallGroup.visible = cameraPos.z >= -roomD / 2 + 1.05;
      } else {
        leftWallGroup.visible = true;
        rightWallGroup.visible = true;
        backWallGroup.visible = true;
      }

      if (blessingGlow > 0) {
        blessingGlow = Math.max(0, blessingGlow - dt * 0.55);
      }

      // Gentle halo bob & glow pulse
      statue.halo.position.y = 2.74 + Math.sin(elapsed * 2.1) * 0.055;
      statue.halo.rotation.z = Math.sin(elapsed * 1.1) * 0.06;
      statue.haloMat.emissiveIntensity = 0.85 + Math.sin(elapsed * 2.6) * 0.16 + blessingGlow * 1.4;

      // Heart warm pulse
      const hScale = 0.92 + Math.sin(elapsed * 3.0) * 0.04 + blessingGlow * 0.14;
      statue.heart.scale.setScalar(hScale);
      statue.heartMat.emissiveIntensity = 0.55 + Math.sin(elapsed * 3.0) * 0.14 + blessingGlow * 1.1;

      // Subtle angelic wing breath + joyful flutter when blessed
      const wingAngle = Math.sin(elapsed * 1.8) * 0.045 + Math.sin(elapsed * 10) * blessingGlow * 0.14;
      statue.leftWing.rotation.y = -wingAngle;
      statue.rightWing.rotation.y = wingAngle;

      // Altar glow responds warmly to blessing
      altarLight.intensity = 2.8 + blessingGlow * 1.8;

      // Soft candle flame flicker
      for (const cf of candleFlames) {
        const s = 0.92 + Math.sin(elapsed * 9.5 + cf.phase) * 0.1;
        cf.mesh.scale.set(0.75 * s, 1.45 * s, 0.75 * s);
      }

      // Ambient rising sparkles around the statue
      for (const m of ambientMotes) {
        const cycle = (elapsed * m.speed + m.phase) % 1;
        const a = m.angle + elapsed * 0.28;
        m.sprite.position.set(
          Math.cos(a) * m.radius,
          1.05 + cycle * 2.55,
          -4.55 + Math.sin(a) * m.radius
        );
        const s = 0.22 + Math.sin(cycle * Math.PI) * 0.18;
        m.sprite.scale.set(s, s, 1);
        (m.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(cycle * Math.PI) * 0.72;
      }

      // Blessing burst particles
      for (const bp of burstParticles) {
        if (!bp.sprite.visible) continue;
        bp.life += dt;
        if (bp.life >= bp.maxLife) {
          bp.sprite.visible = false;
          continue;
        }
        const t = bp.life / bp.maxLife;
        bp.sprite.position.addScaledVector(bp.vel, dt);
        bp.vel.y -= dt * 0.35;
        const s = 0.36 + Math.sin(t * Math.PI) * 0.28;
        bp.sprite.scale.set(s, s, 1);
        (bp.sprite.material as THREE.SpriteMaterial).opacity = (1 - t) * 0.95;
      }
    },
  };
}
