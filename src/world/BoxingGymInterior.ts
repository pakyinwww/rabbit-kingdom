import * as THREE from 'three';
import { IS_MOBILE } from '../config/performance';
import type { CircleCollider } from './CottageVillage';

export interface WoodenDummySpot {
  index: number;
  dummyPos: THREE.Vector3;
  spotPos: THREE.Vector3;
  faceYaw: number;
}

export interface BoxingGymInterior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  doorPos: THREE.Vector3;
  isOnExitMat: (pos: THREE.Vector3) => boolean;
  dummies: WoodenDummySpot[];
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  triggerDummyHit: (dummyIndex: number, kind: 'punch' | 'kick', strength?: number) => void;
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

function createDojoFloorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c89763';
  ctx.fillRect(0, 0, size, size);

  const plankCount = 8;
  const plankH = size / plankCount;
  const tones = ['#c99660', '#be8b55', '#d1a06b', '#c4915b', '#b8844e', '#cca06a'];

  for (let i = 0; i < plankCount; i++) {
    const y = i * plankH;
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(0, y + 1, size, plankH - 2);

    // Subtle wood grain streaks
    ctx.strokeStyle = 'rgba(110, 68, 32, 0.16)';
    ctx.lineWidth = 1.2;
    for (let g = 0; g < 3; g++) {
      const gy = y + 6 + g * 9;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(size * 0.33, gy + (g % 2 === 0 ? 2 : -2), size * 0.66, gy - 1.5, size, gy);
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = 'rgba(92, 54, 24, 0.42)';
    ctx.fillRect(0, y, size, 1.5);

    // Vertical end-joint offset per row
    const jointX = ((i * 87 + 40) % (size - 32)) + 16;
    ctx.fillRect(jointX, y, 1.5, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDojoPlaqueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  // Rich dark lacquered mahogany background
  ctx.fillStyle = '#3b1c12';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Inner golden frame
  ctx.strokeStyle = '#e8c15a';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  ctx.strokeStyle = '#b98932';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

  // Golden martial arts calligraphy
  ctx.fillStyle = '#f8dc82';
  ctx.font = 'bold 84px "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('粗腳門拳館', canvas.width / 2, canvas.height / 2 + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createScrollTexture(chars: string[]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Cream rice-paper scroll
  ctx.fillStyle = '#f6ebd4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vermilion border
  ctx.strokeStyle = '#a8362a';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 16, canvas.width - 24, canvas.height - 32);

  ctx.fillStyle = '#251a14';
  ctx.font = 'bold 74px "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = 108;
  const stepY = 98;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], canvas.width / 2, startY + i * stepY);
  }

  // Red artist chop seal at bottom right
  ctx.fillStyle = '#c8342b';
  ctx.fillRect(108, 430, 24, 24);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createImpactStarSprite(kind: 'punch' | 'kick'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  const cx = 48;
  const cy = 48;

  const isPunch = kind === 'punch';
  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 40);
  grad.addColorStop(0, isPunch ? 'rgba(255, 250, 210, 1)' : 'rgba(255, 232, 190, 1)');
  grad.addColorStop(0.5, isPunch ? 'rgba(255, 190, 68, 0.85)' : 'rgba(255, 118, 66, 0.85)');
  grad.addColorStop(1, 'rgba(255, 140, 50, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isPunch ? '#fff8cc' : '#ffe0a8';
  ctx.beginPath();
  const points = isPunch ? 8 : 10;
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const r = i % 2 === 0 ? 32 : 11;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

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

interface WoodenDummyRig {
  root: THREE.Group;
  trunkPivot: THREE.Group;
  tiltX: number;
  tiltZ: number;
  velX: number;
  velZ: number;
  twistY: number;
  velTwist: number;
}

/**
 * Builds a traditional Wing Chun wooden training dummy (詠春木樁 / 木人樁)
 * with hardwood trunk, 3 angled arms, protruding kicking leg, and sturdy cross-frame base.
 */
function buildWoodenDummy(
  trunkMat: THREE.MeshStandardMaterial,
  darkWoodMat: THREE.MeshStandardMaterial,
  padMat: THREE.MeshStandardMaterial
): WoodenDummyRig {
  const root = new THREE.Group();

  // Sturdy cross-frame timber base bolted to the dojo floor
  const baseA = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.24), darkWoodMat);
  baseA.position.y = 0.06;
  baseA.castShadow = true;
  baseA.receiveShadow = true;
  root.add(baseA);

  const baseB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 1.18), darkWoodMat);
  baseB.position.y = 0.06;
  baseB.castShadow = true;
  baseB.receiveShadow = true;
  root.add(baseB);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.14, 16), darkWoodMat);
  collar.position.y = 0.16;
  collar.castShadow = true;
  collar.receiveShadow = true;
  root.add(collar);

  // Pivot group at collar height so strikes make the dummy wobble & rattle naturally
  const trunkPivot = new THREE.Group();
  trunkPivot.position.y = 0.16;
  root.add(trunkPivot);

  // Main cylindrical hardwood trunk
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.195, 1.88, 16), trunkMat);
  trunk.position.y = 0.94;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  trunkPivot.add(trunk);

  // Rounded polished wooden cap on top of trunk
  const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), trunkMat);
  topCap.scale.set(1, 0.45, 1);
  topCap.position.y = 1.88;
  topCap.castShadow = true;
  trunkPivot.add(topCap);

  // Protective red leather strike wrap bands around the chest & waist of the dummy
  const upperBand = new THREE.Mesh(new THREE.CylinderGeometry(0.192, 0.192, 0.22, 16), padMat);
  upperBand.position.y = 1.38;
  trunkPivot.add(upperBand);

  const lowerBand = new THREE.Mesh(new THREE.CylinderGeometry(0.198, 0.198, 0.18, 16), padMat);
  lowerBand.position.y = 0.72;
  trunkPivot.add(lowerBand);

  // Two upper parallel wooden arms sticking forward (+Z toward the practitioner)
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.056, 0.56, 10), trunkMat);
    arm.rotation.x = Math.PI / 2 - 0.1;
    arm.rotation.z = side * -0.14;
    arm.position.set(side * 0.16, 1.38, 0.32);
    arm.castShadow = true;
    trunkPivot.add(arm);

    // Back peg protruding slightly through the trunk
    const peg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.12), darkWoodMat);
    peg.position.set(side * 0.11, 1.36, -0.2);
    trunkPivot.add(peg);
  }

  // Lower middle wooden arm
  const midArm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.058, 0.54, 10), trunkMat);
  midArm.rotation.x = Math.PI / 2 - 0.06;
  midArm.position.set(0, 1.05, 0.33);
  midArm.castShadow = true;
  trunkPivot.add(midArm);

  // Iconic bent wooden kicking leg jutting out near the bottom (+Z)
  const legUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.42, 10), trunkMat);
  legUpper.rotation.x = Math.PI * 0.36;
  legUpper.position.set(0, 0.52, 0.26);
  legUpper.castShadow = true;
  trunkPivot.add(legUpper);

  const legLower = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.46, 10), trunkMat);
  legLower.rotation.x = -0.12;
  legLower.position.set(0, 0.28, 0.43);
  legLower.castShadow = true;
  trunkPivot.add(legLower);

  return {
    root,
    trunkPivot,
    tiltX: 0,
    tiltZ: 0,
    velX: 0,
    velZ: 0,
    twistY: 0,
    velTwist: 0,
  };
}

export function buildBoxingGymInterior(): BoxingGymInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 11.4;
  const roomD = 10.6;
  const wallH = 4.6;
  const colliders: CircleCollider[] = [];

  // --- Warm Dojo Floor & Central Training Mat ---
  const floorTex = createDojoFloorTexture();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const tatamiOuter = new THREE.Mesh(
    new THREE.BoxGeometry(8.4, 0.035, 6.2),
    new THREE.MeshStandardMaterial({ color: '#a8342e', roughness: 0.88 })
  );
  tatamiOuter.position.set(0, 0.0175, -0.75);
  tatamiOuter.receiveShadow = true;
  root.add(tatamiOuter);

  const tatamiInner = new THREE.Mesh(
    new THREE.BoxGeometry(7.9, 0.04, 5.7),
    new THREE.MeshStandardMaterial({ color: '#e6d3a6', roughness: 0.86 })
  );
  tatamiInner.position.set(0, 0.02, -0.75);
  tatamiInner.receiveShadow = true;
  root.add(tatamiInner);

  // --- Dojo Walls, Dark Timber Pillars & Wainscoting ---
  const plasterMat = new THREE.MeshStandardMaterial({ color: '#f6ecdb', roughness: 0.9 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#5c3822', roughness: 0.8 });
  const dummyWoodMat = new THREE.MeshStandardMaterial({ color: '#b97b42', roughness: 0.58 });
  const redPadMat = new THREE.MeshStandardMaterial({ color: '#c8342c', roughness: 0.52 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#e8c15a', metalness: 0.45, roughness: 0.35 });

  // --- Dojo Walls (open south side + camera-aware cutaway so view is never blocked) ---
  const backWallGroup = new THREE.Group();
  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  root.add(backWallGroup, leftWallGroup, rightWallGroup);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, wallH, 0.25), plasterMat);
  backWall.position.set(0, wallH / 2, -roomD / 2);
  backWall.receiveShadow = true;
  backWallGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, wallH, roomD), plasterMat);
  leftWall.position.set(-roomW / 2, wallH / 2, 0);
  leftWall.receiveShadow = true;
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, wallH, roomD), plasterMat);
  rightWall.position.set(roomW / 2, wallH / 2, 0);
  rightWall.receiveShadow = true;
  rightWallGroup.add(rightWall);

  // Wooden wainscoting along lower walls
  const wainscotBack = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.1, 1.15, 0.08), darkWoodMat);
  wainscotBack.position.set(0, 0.575, -roomD / 2 + 0.15);
  backWallGroup.add(wainscotBack);

  for (const side of [-1, 1]) {
    const wainscotSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, roomD - 0.1), darkWoodMat);
    wainscotSide.position.set(side * (roomW / 2 - 0.15), 0.575, 0);
    (side < 0 ? leftWallGroup : rightWallGroup).add(wainscotSide);
  }

  // Timber pillars & ceiling rafters
  for (const px of [-roomW / 2 + 0.2, -2.8, 2.8, roomW / 2 - 0.2]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH, 0.24), darkWoodMat);
    pillar.position.set(px, wallH / 2, -roomD / 2 + 0.2);
    pillar.castShadow = true;
    backWallGroup.add(pillar);
  }
  for (const pz of [-3.2, 0]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.22, 0.24), darkWoodMat);
    beam.position.set(0, wallH - 0.25, pz);
    root.add(beam);
  }

  // --- Back Wall Centerpiece Plaque ("粗腳門拳館") & Hanging Scrolls ---
  const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.32, 0.12), darkWoodMat);
  plaqueFrame.position.set(0, 3.35, -roomD / 2 + 0.18);
  backWallGroup.add(plaqueFrame);

  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.32, 1.18),
    new THREE.MeshStandardMaterial({ map: createDojoPlaqueTexture(), roughness: 0.45 })
  );
  plaqueFace.position.set(0, 3.35, -roomD / 2 + 0.25);
  backWallGroup.add(plaqueFace);

  const leftScrollTex = createScrollTexture(['拳', '腳', '生', '風']);
  const rightScrollTex = createScrollTexture(['以', '武', '會', '友']);
  for (const [sx, tex] of [
    [-3.95, leftScrollTex],
    [3.95, rightScrollTex],
  ] as const) {
    const scrollMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 2.35),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })
    );
    scrollMesh.position.set(sx, 2.55, -roomD / 2 + 0.2);
    backWallGroup.add(scrollMesh);

    for (const ry of [3.74, 1.36]) {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.92, 10), darkWoodMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(sx, ry, -roomD / 2 + 0.21);
      backWallGroup.add(roller);
    }
  }

  // --- Side Wall Hanging Red Punching Bags ---
  const hangingBags: Array<{ pivot: THREE.Group; phase: number }> = [];
  for (const [bx, bz, phase] of [
    [-4.55, 0.4, 0.2],
    [4.55, 0.4, 2.1],
  ] as const) {
    const bagPivot = new THREE.Group();
    bagPivot.position.set(bx, 3.7, bz);
    root.add(bagPivot);

    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.05, 8), goldMat);
    chain.position.y = -0.52;
    bagPivot.add(chain);

    const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.95, 8, 14), redPadMat);
    bag.position.y = -1.62;
    bag.castShadow = true;
    bagPivot.add(bag);

    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.14, 14), goldMat);
    stripe.position.y = -1.35;
    bagPivot.add(stripe);

    hangingBags.push({ pivot: bagPivot, phase });
    colliders.push({ x: bx, z: bz, radius: 0.58 });
  }

  // --- Decorative Dojo Bench & Towel Corner on Left ---
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 2.1), darkWoodMat);
  benchSeat.position.set(-4.75, 0.52, -2.55);
  benchSeat.castShadow = true;
  benchSeat.receiveShadow = true;
  root.add(benchSeat);
  for (const lz of [-3.35, -1.75]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.12), darkWoodMat);
    leg.position.set(-4.75, 0.25, lz);
    root.add(leg);
  }
  colliders.push({ x: -4.75, z: -2.55, radius: 0.72 });

  // --- Three Interactive Wing Chun Wooden Dummies (木樁) ---
  const dummyPositions: Array<[number, number]> = [
    [-2.55, -1.75],
    [0.0, -2.25],
    [2.55, -1.75],
  ];
  const dummyRigs: WoodenDummyRig[] = [];
  const dummies: WoodenDummySpot[] = [];

  for (let i = 0; i < dummyPositions.length; i++) {
    const [dx, dz] = dummyPositions[i];
    const rig = buildWoodenDummy(dummyWoodMat, darkWoodMat, redPadMat);
    rig.root.position.set(dx, 0, dz);
    root.add(rig.root);
    dummyRigs.push(rig);

    colliders.push({ x: dx, z: dz, radius: 0.58 });
    dummies.push({
      index: i,
      dummyPos: new THREE.Vector3(dx, 0, dz),
      spotPos: new THREE.Vector3(dx, 0, dz + 1.18),
      faceYaw: Math.PI, // Facing -Z toward the wooden dummy
    });
  }

  // --- Warm Hanging Dojo Paper Lanterns & Lighting ---
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff4d4',
    emissive: '#ffbf5e',
    emissiveIntensity: 0.95,
    roughness: 0.35,
  });
  for (const lx of [-2.8, 0, 2.8]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 6), darkWoodMat);
    cord.position.set(lx, wallH - 0.55, -0.9);
    root.add(cord);

    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lanternGlowMat);
    lantern.scale.set(1, 1.25, 1);
    lantern.position.set(lx, wallH - 1.05, -0.9);
    root.add(lantern);
  }

  const mainLight = new THREE.PointLight('#ffe6be', 2.8, 18, 1.2);
  mainLight.position.set(0, 3.85, -0.4);
  mainLight.castShadow = !IS_MOBILE;
  root.add(mainLight);

  const frontFillLight = new THREE.PointLight('#ffdca8', 1.4, 15, 1.3);
  frontFillLight.position.set(0, 3.4, 3.4);
  root.add(frontFillLight);

  // --- Impact Burst Particles (sparks & comic stars when hitting wooden dummies!) ---
  const impactParticles: Array<{
    sprite: THREE.Sprite;
    vel: THREE.Vector3;
    life: number;
    maxLife: number;
  }> = [];
  for (let i = 0; i < 18; i++) {
    const sp = createImpactStarSprite(i % 2 === 0 ? 'punch' : 'kick');
    sp.visible = false;
    root.add(sp);
    impactParticles.push({
      sprite: sp,
      vel: new THREE.Vector3(),
      life: 0,
      maxLife: 0.45,
    });
  }
  let nextParticleIdx = 0;

  // --- South Entrance / Exit Doormat (open south side for clear camera view) ---
  const doorMatW = 2.0;
  const doorMatD = 0.9;
  const doorPos = new THREE.Vector3(0, 0, roomD / 2 - 0.85);
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(doorMatW, 0.04, doorMatD),
    new THREE.MeshStandardMaterial({ color: '#b54032', roughness: 0.9 })
  );
  doormat.position.set(doorPos.x, 0.02, doorPos.z);
  doormat.receiveShadow = true;
  root.add(doormat);

  return {
    root,
    spawnPos: new THREE.Vector3(0, 0, 3.45),
    doorPos,
    isOnExitMat(pos: THREE.Vector3) {
      return (
        Math.abs(pos.x - doorPos.x) <= doorMatW / 2 + 0.15 &&
        Math.abs(pos.z - doorPos.z) <= doorMatD / 2 + 0.15
      );
    },
    dummies,
    roomHalfW: roomW / 2 - 0.75,
    roomHalfD: roomD / 2 - 0.75,
    colliders,
    triggerDummyHit(dummyIndex: number, kind: 'punch' | 'kick', strength = 1.0) {
      const rig = dummyRigs[dummyIndex];
      const spot = dummies[dummyIndex];
      if (!rig || !spot) return;

      // Apply crisp wooden recoil impulse (pushing away from practitioner toward -Z + slight side rattle)
      const sideSign = Math.random() < 0.5 ? -1 : 1;
      rig.velX -= (kind === 'kick' ? 3.2 : 2.3) * strength;
      rig.velZ += sideSign * (kind === 'kick' ? 1.5 : 1.15) * strength;
      rig.velTwist += sideSign * (kind === 'kick' ? 4.4 : 3.2) * strength;

      // Spawn 4-5 impact spark sprites around upper arms (punch) or lower leg (kick)
      const hitY = kind === 'kick' ? 0.62 : 1.38;
      const count = kind === 'kick' ? 5 : 4;
      for (let i = 0; i < count; i++) {
        const p = impactParticles[nextParticleIdx];
        nextParticleIdx = (nextParticleIdx + 1) % impactParticles.length;
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        p.sprite.visible = true;
        p.sprite.position.set(
          spot.dummyPos.x + (Math.random() - 0.5) * 0.28,
          hitY + (Math.random() - 0.5) * 0.24,
          spot.dummyPos.z + 0.36
        );
        p.vel.set(
          Math.cos(angle) * (1.2 + Math.random() * 0.9),
          0.7 + Math.random() * 1.1,
          0.6 + Math.random() * 0.9
        );
        p.life = 0;
        p.maxLife = 0.32 + Math.random() * 0.16;
      }
    },
    update(dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
      const clampedDt = Math.min(dt, 0.05);

      // Automatic camera-aware cutaway walls so orbiting behind any wall never blocks the view
      if (cameraPos) {
        leftWallGroup.visible = cameraPos.x >= -roomW / 2 + 1.0;
        rightWallGroup.visible = cameraPos.x <= roomW / 2 - 1.0;
        backWallGroup.visible = cameraPos.z >= -roomD / 2 + 1.0;
      } else {
        leftWallGroup.visible = true;
        rightWallGroup.visible = true;
        backWallGroup.visible = true;
      }

      // Damped spring oscillation for each wooden dummy
      for (const rig of dummyRigs) {
        const stiffness = 135;
        const damping = 11.5;

        rig.velX += (-stiffness * rig.tiltX - damping * rig.velX) * clampedDt;
        rig.velZ += (-stiffness * rig.tiltZ - damping * rig.velZ) * clampedDt;
        rig.velTwist += (-110 * rig.twistY - 10.5 * rig.velTwist) * clampedDt;

        rig.tiltX = THREE.MathUtils.clamp(rig.tiltX + rig.velX * clampedDt, -0.26, 0.26);
        rig.tiltZ = THREE.MathUtils.clamp(rig.tiltZ + rig.velZ * clampedDt, -0.22, 0.22);
        rig.twistY = THREE.MathUtils.clamp(rig.twistY + rig.velTwist * clampedDt, -0.35, 0.35);

        rig.trunkPivot.rotation.set(rig.tiltX, rig.twistY, rig.tiltZ);
      }

      // Gentle ambient sway on the side punching bags
      for (const bag of hangingBags) {
        bag.pivot.rotation.z = Math.sin(elapsed * 1.4 + bag.phase) * 0.04;
        bag.pivot.rotation.x = Math.cos(elapsed * 1.1 + bag.phase) * 0.025;
      }

      // Impact star particles
      for (const p of impactParticles) {
        if (!p.sprite.visible) continue;
        p.life += clampedDt;
        if (p.life >= p.maxLife) {
          p.sprite.visible = false;
          continue;
        }
        const t = p.life / p.maxLife;
        p.sprite.position.addScaledVector(p.vel, clampedDt);
        p.vel.multiplyScalar(0.92);
        const s = 0.34 + Math.sin(t * Math.PI) * 0.28;
        p.sprite.scale.set(s, s, 1);
        (p.sprite.material as THREE.SpriteMaterial).opacity = (1 - t) * 0.95;
      }
    },
  };
}
