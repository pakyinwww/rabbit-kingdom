import * as THREE from 'three';
import { createFabricMaterial } from '../config/performance';
import { getFabricBumpTexture } from '../textures/proceduralTextures';
import { DialogueCloud } from './DialogueCloud';

export type FounderWangPose =
  | 'idle'
  | 'walk'
  | 'holdHandWalk'
  | 'fenceVault'
  | 'boardHop'
  | 'photoSmile'
  | 'phonePhoto'
  | 'phoneSelfie'
  | 'champagneWatch'
  | 'champagneReceive'
  | 'champagneToast'
  | 'champagneSip'
  | 'kissed'
  | 'surrounded'
  | 'kicked'
  | 'wave'
  | 'leave'
  | 'bedPhone'
  | 'lieAurora'
  | 'boatRow'
  | 'treadmillWalk'
  | 'treadmillSprint'
  | 'treadmillFallen'
  | 'sofaTv'
  | 'diningEat'
  | 'weirdCook';

export interface FounderWangUpdateOptions {
  dt: number;
  elapsed: number;
  pose: FounderWangPose;
  moveSpeed?: number;
  /** Optional explicit forward/backward roll angle (radians) when tumbling off the treadmill! */
  tumblePitch?: number;
  /** Optional rowing stroke pull (-1..1) for the 'boatRow' pose. */
  rowingPull?: number;
  /** Normalized progress (0..1) for 'fenceVault' (東莞仔跨欄) or 'boardHop' animations. */
  actionProgress?: number;
}

interface KickStarParticle {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

/**
 * Generates the matte jet-black padded winter parka jacket texture from the reference photo:
 * soft horizontal puffer baffles, storm placket with snap buttons, dark front zipper,
 * and muted slate blue-grey crew-neck inner sweater visible at the open collar.
 */
function createJacketTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base deep matte charcoal-black parka fabric
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#22262e');
  grad.addColorStop(0.5, '#1a1d24');
  grad.addColorStop(1, '#14171d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft padded horizontal puffer baffle bands
  for (let y = 110; y < 490; y += 92) {
    const puffGrad = ctx.createLinearGradient(0, y - 34, 0, y + 34);
    puffGrad.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
    puffGrad.addColorStop(0.42, 'rgba(255, 255, 255, 0.055)');
    puffGrad.addColorStop(1, 'rgba(0, 0, 0, 0.12)');
    ctx.fillStyle = puffGrad;
    ctx.fillRect(0, y - 34, 512, 68);

    // Subtle recessed horizontal stitch seam
    ctx.strokeStyle = 'rgba(8, 10, 14, 0.62)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y + 34);
    ctx.lineTo(512, y + 34);
    ctx.stroke();
  }

  // Note: On CylinderGeometry/CapsuleGeometry UV, u = 0.5 faces +Z (front center)
  const frontCenterX = 256;

  // Center matte storm placket & zipper seam
  ctx.fillStyle = '#15181e';
  ctx.fillRect(frontCenterX - 11, 92, 22, 420);
  ctx.strokeStyle = '#0d0f14';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(frontCenterX, 92);
  ctx.lineTo(frontCenterX, 512);
  ctx.stroke();

  // Subtle side pocket seams
  ctx.strokeStyle = 'rgba(8, 10, 14, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(frontCenterX - 90, 290);
  ctx.lineTo(frontCenterX - 64, 412);
  ctx.moveTo(frontCenterX + 90, 290);
  ctx.lineTo(frontCenterX + 64, 412);
  ctx.stroke();

  // Open V-collar showing muted slate blue-grey crew-neck inner sweater (just like the photo!)
  ctx.fillStyle = '#334652';
  ctx.beginPath();
  ctx.moveTo(frontCenterX - 54, 0);
  ctx.lineTo(frontCenterX + 54, 0);
  ctx.lineTo(frontCenterX, 118);
  ctx.closePath();
  ctx.fill();

  // Soft rib-knit neckline curve on the inner slate sweater
  ctx.strokeStyle = '#273742';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(frontCenterX, 12, 40, 0.14 * Math.PI, 0.86 * Math.PI);
  ctx.stroke();

  // Wide matte-black jacket lapels framing the V-neck
  ctx.strokeStyle = '#12151b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(frontCenterX - 56, 0);
  ctx.lineTo(frontCenterX, 120);
  ctx.lineTo(frontCenterX + 56, 0);
  ctx.stroke();

  // Subtle matte black snap buttons along the upper lapel & placket
  const snaps: Array<[number, number]> = [
    [frontCenterX - 38, 66],
    [frontCenterX + 38, 66],
    [frontCenterX - 18, 134],
    [frontCenterX + 18, 134],
    [frontCenterX + 7, 224],
    [frontCenterX + 7, 324],
    [frontCenterX + 7, 424],
  ];
  for (const [sx, sy] of snaps) {
    ctx.fillStyle = '#0e1015';
    ctx.beginPath();
    ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b414d';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a clean, smooth warm peach face texture with soft rosy cheeks.
 */
function createFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f0c2a0';
  ctx.fillRect(0, 0, 512, 512);

  // SphereGeometry UVs map u = 0.25 or u = 0.5 depending on rotation; we rotate head sphere so u = 0.5 is front (+Z)
  const cx = 256;

  // Soft warm cheek blush
  const drawBlush = (bx: number, by: number) => {
    const g = ctx.createRadialGradient(bx, by, 4, bx, by, 38);
    g.addColorStop(0, 'rgba(232, 138, 124, 0.34)');
    g.addColorStop(1, 'rgba(232, 138, 124, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, 38, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(cx - 54, 286);
  drawBlush(cx + 54, 286);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a fine brushed dark espresso hair texture with soft silky strand lines
 * and a gentle natural sheen band across the crown.
 */
function createHairTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, 0, 256);
  baseGrad.addColorStop(0, '#2a1f19');
  baseGrad.addColorStop(0.45, '#241a15');
  baseGrad.addColorStop(1, '#1c1410');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Fine vertical brushed hair strands
  let seed = 9187;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 220; i++) {
    const x = rand() * 256;
    const bright = rand() > 0.45;
    ctx.strokeStyle = bright
      ? `rgba(88, 66, 54, ${(0.12 + rand() * 0.16).toFixed(2)})`
      : `rgba(14, 10, 8, ${(0.22 + rand() * 0.2).toFixed(2)})`;
    ctx.lineWidth = 0.9 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + (rand() - 0.5) * 6, 128, x + (rand() - 0.5) * 4, 256);
    ctx.stroke();
  }

  // Soft silky sheen band across the upper-middle crown
  const sheenGrad = ctx.createLinearGradient(0, 56, 0, 126);
  sheenGrad.addColorStop(0, 'rgba(130, 104, 88, 0)');
  sheenGrad.addColorStop(0.5, 'rgba(130, 104, 88, 0.16)');
  sheenGrad.addColorStop(1, 'rgba(130, 104, 88, 0)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, 56, 256, 70);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a smooth, ribbon-flattened tapered hair lock along a 3D Catmull-Rom curve
 * so bangs & layered strands drape organically over the head instead of using spiky cones.
 */
function createHairStrandGeometry(
  points: Array<[number, number, number]>,
  rootRadius: number,
  midRadius: number,
  tipRadius: number,
  flattenZ = 0.52,
  tubularSegments = 12,
  radialSegments = 8
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, P);
    // Smoothly swell from root to mid, then taper cleanly to a soft feathered tip
    const radius =
      t < 0.35
        ? THREE.MathUtils.lerp(rootRadius, midRadius, t / 0.35)
        : THREE.MathUtils.lerp(midRadius, tipRadius, Math.pow((t - 0.35) / 0.65, 1.15));

    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sinV = Math.sin(v);
      const cosV = -Math.cos(v);

      const rx = radius * cosV;
      const ry = radius * flattenZ * sinV;

      const nx = cosV * N.x + sinV * B.x;
      const ny = cosV * N.y + sinV * B.y;
      const nz = cosV * N.z + sinV * B.z;

      vertex.set(
        P.x + rx * N.x + ry * B.x,
        P.y + rx * N.y + ry * B.y,
        P.z + rx * N.z + ry * B.z
      );

      positions.push(vertex.x, vertex.y, vertex.z);
      const nLen = Math.hypot(nx, ny, nz) || 1;
      normals.push(nx / nLen, ny / nLen, nz / nLen);
      uvs.push(j / radialSegments, t);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural 3D storybook figurine of 創村夫婦其中一位：王柏然 (Wang Pak-Yin),
 * faithfully modeled from the user's photo:
 * - Messy chestnut-brown tousled hair
 * - Iconic bright yellow flower-shaped sunglasses with mirrored lenses
 * - Subtle moustache/chin stubble & friendly expression
 * - Teal-blue North Face-style zippered windbreaker over a dark inner tee
 * - Dark trousers & casual sneakers, plus lively walk/surrounded/kicked/wave animations!
 */
export class FounderWangDoll {
  public readonly root: THREE.Group;
  public readonly visualRoot: THREE.Group;
  public readonly dialogueCloud: DialogueCloud;

  private readonly bodyGroup: THREE.Group;
  private readonly headGroup: THREE.Group;
  private readonly glassesGroup: THREE.Group;
  private readonly mouthSmile: THREE.Mesh;
  private readonly mouthBigSmile: THREE.Group;
  private readonly mouthShock: THREE.Mesh;
  private readonly leftArmPivot: THREE.Group;
  private readonly rightArmPivot: THREE.Group;
  private readonly leftLegPivot: THREE.Group;
  private readonly rightLegPivot: THREE.Group;
  private readonly phoneGroup: THREE.Group;
  private readonly phoneFlashMesh: THREE.Mesh;
  private readonly phoneFlashMat: THREE.MeshBasicMaterial;
  private phoneFlashTimer = 0;
  private phoneHandSide: 'left' | 'right' = 'right';
  private readonly chefHatGroup: THREE.Group;
  private readonly ladleGroup: THREE.Group;
  private readonly chopsticksGroup: THREE.Group;
  private champagneFluteGroup: THREE.Group | null = null;
  private champagneFluteLiquidMesh: THREE.Mesh | null = null;
  private champagneFluteVisible = false;
  private champagneFluteFill = 0;

  private readonly hitBurstGroup: THREE.Group;
  private readonly hitStars: KickStarParticle[] = [];
  private readonly skinMat: THREE.MeshStandardMaterial;
  private readonly faceMat: THREE.MeshStandardMaterial;
  private basketWarmGlow = 0;

  private animTime = 0;
  private walkPhase = 0;
  private flinchTimer = 0;
  private flinchDir = 1;
  private lieAngle = 0;

  constructor() {
    this.root = new THREE.Group();
    this.visualRoot = new THREE.Group();
    this.root.add(this.visualRoot);

    const fabricBump = getFabricBumpTexture();
    const jacketTex = createJacketTexture();
    const faceTex = createFaceTexture();
    const hairTex = createHairTexture();

    const jacketMat = createFabricMaterial({
      map: jacketTex,
      bumpMap: fabricBump,
      bumpScale: 0.009,
      roughness: 0.72,
      metalness: 0.04,
    });
    const jacketSleeveMat = createFabricMaterial({
      color: '#1b1e25',
      bumpMap: fabricBump,
      bumpScale: 0.009,
      roughness: 0.72,
      metalness: 0.04,
    });
    const jacketCollarMat = createFabricMaterial({
      color: '#15181e',
      roughness: 0.76,
      metalness: 0.03,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: '#f0c2a0',
      roughness: 0.78,
      metalness: 0.0,
    });
    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      roughness: 0.76,
      metalness: 0.0,
    });
    this.skinMat = skinMat;
    this.faceMat = faceMat;
    const hairMat = new THREE.MeshStandardMaterial({
      map: hairTex,
      color: '#ffffff',
      roughness: 0.56,
      metalness: 0.06,
    });
    const hairStrandMat = new THREE.MeshStandardMaterial({
      map: hairTex,
      color: '#d9d0cb',
      roughness: 0.52,
      metalness: 0.08,
    });
    const pantsMat = createFabricMaterial({
      color: '#2b323d',
      bumpMap: fabricBump,
      bumpScale: 0.01,
      roughness: 0.86,
    });
    const shoeMat = new THREE.MeshStandardMaterial({
      color: '#ece9e1',
      roughness: 0.72,
    });
    const shoeAccentMat = new THREE.MeshStandardMaterial({
      color: '#252932',
      roughness: 0.68,
    });

    // --- TORSO (Matte Black Hooded Winter Parka / Puffer Jacket) ---
    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.set(0, 1.02, 0);
    this.visualRoot.add(this.bodyGroup);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.325, 0.7, 24), jacketMat);
    // Rotate so u=0.5 of cylinder faces +Z
    torso.rotation.y = Math.PI;
    torso.scale.set(1.07, 1.0, 0.82);
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.bodyGroup.add(torso);

    // Cozy padded shoulders & rounded parka hem
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.292, 18, 12), jacketSleeveMat);
    shoulderCap.position.y = 0.295;
    shoulderCap.scale.set(1.08, 0.48, 0.84);
    shoulderCap.castShadow = true;
    this.bodyGroup.add(shoulderCap);

    const hemRing = new THREE.Mesh(new THREE.TorusGeometry(0.302, 0.052, 10, 22), jacketCollarMat);
    hemRing.rotation.x = Math.PI / 2;
    hemRing.scale.set(1.07, 0.82, 1.0);
    hemRing.position.y = -0.33;
    this.bodyGroup.add(hemRing);

    // Matte gunmetal zipper pull tab right below open V-collar
    const zipperMat = new THREE.MeshStandardMaterial({
      color: '#4b5260',
      roughness: 0.32,
      metalness: 0.72,
    });
    const zipperPull = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.068, 0.02), zipperMat);
    zipperPull.position.set(0, 0.11, 0.258);
    zipperPull.rotation.x = 0.14;
    this.bodyGroup.add(zipperPull);

    // Cozy wide stand-up padded black parka collar & open front lapels (matching photo!)
    const collarArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.215, 0.072, 12, 22, Math.PI * 1.48),
      jacketCollarMat
    );
    collarArc.rotation.x = Math.PI / 2;
    collarArc.rotation.z = Math.PI * 0.76;
    collarArc.position.set(0, 0.375, -0.02);
    collarArc.castShadow = true;
    this.bodyGroup.add(collarArc);

    // Left & right open folded puffy collar lapels with tiny snap studs
    for (const side of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.19, 0.06), jacketSleeveMat);
      lapel.position.set(side * 0.155, 0.33, 0.175);
      lapel.rotation.set(-0.22, side * -0.42, side * -0.24);
      lapel.castShadow = true;
      this.bodyGroup.add(lapel);

      const snapStud = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10), zipperMat);
      snapStud.rotation.x = Math.PI / 2;
      snapStud.position.set(side * 0.15, 0.31, 0.212);
      this.bodyGroup.add(snapStud);
    }

    const foldedHood = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12), jacketSleeveMat);
    foldedHood.position.set(0, 0.33, -0.195);
    foldedHood.scale.set(1.16, 0.58, 0.78);
    foldedHood.castShadow = true;
    this.bodyGroup.add(foldedHood);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.16, 14), skinMat);
    neck.position.set(0, 0.42, 0.01);
    neck.castShadow = true;
    this.bodyGroup.add(neck);

    // --- HEAD ---
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.5, 0.01);
    this.bodyGroup.add(this.headGroup);

    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.305, 24, 20), faceMat);
    // Align sphere texture u=0.5 directly to +Z
    headSphere.rotation.y = -Math.PI / 2;
    headSphere.position.y = 0.26;
    headSphere.scale.set(0.96, 1.06, 0.96);
    headSphere.castShadow = true;
    headSphere.receiveShadow = true;
    this.headGroup.add(headSphere);

    // Cute ears
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), skinMat);
      ear.position.set(side * 0.285, 0.24, -0.01);
      ear.scale.set(0.55, 1.05, 0.72);
      ear.castShadow = true;
      this.headGroup.add(ear);
    }

    // Small rounded nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinMat);
    nose.position.set(0, 0.215, 0.295);
    nose.scale.set(1.0, 0.9, 0.85);
    this.headGroup.add(nose);

    // Expressive eyebrows peeking right above the yellow flower sunglasses
    const browMat = new THREE.MeshStandardMaterial({ color: '#261b15', roughness: 0.8 });
    for (const side of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.072, 6, 8), browMat);
      brow.rotation.z = Math.PI / 2 + side * 0.1;
      brow.position.set(side * 0.11, 0.345, 0.268);
      this.headGroup.add(brow);
    }

    // Friendly smile & surprised "O" mouth (when kicked!)
    const mouthMat = new THREE.MeshStandardMaterial({ color: '#c46c6e', roughness: 0.7 });
    this.mouthSmile = new THREE.Mesh(
      new THREE.TorusGeometry(0.048, 0.012, 8, 16, Math.PI * 0.82),
      mouthMat
    );
    this.mouthSmile.position.set(0, 0.145, 0.276);
    this.mouthSmile.rotation.z = Math.PI + Math.PI * 0.09;
    this.headGroup.add(this.mouthSmile);

    // Big cheerful beaming photo smile (開心笑) with bright white teeth!
    this.mouthBigSmile = new THREE.Group();
    const bigSmileInnerMat = new THREE.MeshStandardMaterial({
      color: '#b84452',
      roughness: 0.62,
      side: THREE.DoubleSide,
    });
    const bigSmileInner = new THREE.Mesh(
      new THREE.CircleGeometry(0.065, 18, Math.PI, Math.PI),
      bigSmileInnerMat
    );
    bigSmileInner.position.set(0, 0.152, 0.28);
    bigSmileInner.scale.set(1.22, 0.92, 1);
    const bigSmileTeeth = new THREE.Mesh(
      new THREE.BoxGeometry(0.118, 0.024, 0.014),
      new THREE.MeshBasicMaterial({ color: '#fffdf8' })
    );
    bigSmileTeeth.position.set(0, 0.144, 0.283);
    const bigSmileRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.065, 0.011, 8, 18, Math.PI * 0.88),
      mouthMat
    );
    bigSmileRim.position.set(0, 0.153, 0.282);
    bigSmileRim.rotation.z = Math.PI + Math.PI * 0.06;
    bigSmileRim.scale.set(1.22, 0.92, 1);
    this.mouthBigSmile.add(bigSmileInner, bigSmileTeeth, bigSmileRim);
    this.mouthBigSmile.visible = false;
    this.headGroup.add(this.mouthBigSmile);

    const shockInnerMat = new THREE.MeshStandardMaterial({ color: '#7a2c30', roughness: 0.7 });
    this.mouthShock = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), shockInnerMat);
    this.mouthShock.position.set(0, 0.135, 0.274);
    this.mouthShock.scale.set(0.9, 1.15, 0.45);
    this.mouthShock.visible = false;
    this.headGroup.add(this.mouthShock);

    // --- NEAT NATURAL DARK-BROWN HAIR (soft rounded crop + wispy feathered bangs) ---
    const hairGroup = new THREE.Group();
    hairGroup.position.set(0, 0.26, 0);
    this.headGroup.add(hairGroup);

    // 1. Smooth contoured main hair dome hugging the crown & upper back
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.322, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.57),
      hairMat
    );
    hairCap.position.set(0, 0.018, -0.024);
    hairCap.rotation.x = -0.25;
    hairCap.scale.set(0.99, 1.07, 1.01);
    hairCap.castShadow = true;
    hairCap.receiveShadow = true;
    hairGroup.add(hairCap);

    // 2. Soft asymmetric layered crown fullness (subtle off-center natural part, zero spikes!)
    const crownRight = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), hairMat);
    crownRight.position.set(-0.07, 0.18, 0.02);
    crownRight.scale.set(1.06, 0.72, 1.05);
    crownRight.castShadow = true;
    hairGroup.add(crownRight);

    const crownLeft = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 16), hairMat);
    crownLeft.position.set(0.08, 0.175, 0.01);
    crownLeft.scale.set(1.04, 0.7, 1.04);
    crownLeft.castShadow = true;
    hairGroup.add(crownLeft);

    // 3. Smooth tapered back hair & tidy nape hugging the back of the skull
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.298, 22, 16), hairMat);
    backHair.position.set(0, -0.015, -0.068);
    backHair.scale.set(0.99, 0.96, 0.88);
    backHair.castShadow = true;
    hairGroup.add(backHair);

    const napeHair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), hairMat);
    napeHair.position.set(0, -0.145, -0.095);
    napeHair.scale.set(1.04, 0.62, 0.72);
    napeHair.castShadow = true;
    hairGroup.add(napeHair);

    // 4. Neat close-cropped sides & tapered sideburns right in front of each ear
    for (const side of [-1, 1]) {
      const sidePanel = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 12), hairMat);
      sidePanel.position.set(side * 0.258, 0.07, -0.01);
      sidePanel.scale.set(0.46, 1.15, 0.98);
      sidePanel.rotation.z = side * -0.08;
      sidePanel.castShadow = true;
      hairGroup.add(sidePanel);

      const sideburn = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.095, 6, 10), hairMat);
      sideburn.position.set(side * 0.272, -0.025, 0.068);
      sideburn.scale.set(0.55, 1.0, 0.95);
      sideburn.rotation.set(0.14, 0, side * 0.14);
      hairGroup.add(sideburn);
    }

    // 5. Soft, airy, gently feathered bangs & temple-framing locks draped smoothly over the forehead
    const strandSpecs: Array<{
      pts: Array<[number, number, number]>;
      r0: number;
      r1: number;
      r2: number;
      flat?: number;
      soft?: boolean;
    }> = [
      // Right-of-center wispy bangs curving softly down-left (matching the natural airy part!)
      {
        pts: [
          [-0.08, 0.31, 0.12],
          [-0.12, 0.255, 0.235],
          [-0.145, 0.175, 0.274],
          [-0.135, 0.115, 0.282],
        ],
        r0: 0.044,
        r1: 0.036,
        r2: 0.008,
        flat: 0.45,
      },
      {
        pts: [
          [-0.03, 0.32, 0.13],
          [-0.048, 0.262, 0.252],
          [-0.062, 0.185, 0.289],
          [-0.075, 0.122, 0.292],
        ],
        r0: 0.042,
        r1: 0.032,
        r2: 0.007,
        flat: 0.44,
        soft: true,
      },
      // Delicate central feathered wisp right across the center forehead
      {
        pts: [
          [0.015, 0.322, 0.125],
          [0.012, 0.265, 0.256],
          [0.002, 0.192, 0.294],
          [-0.012, 0.128, 0.295],
        ],
        r0: 0.036,
        r1: 0.028,
        r2: 0.006,
        flat: 0.42,
      },
      // Left-of-center wispy bangs sweeping gently down & slightly right
      {
        pts: [
          [0.06, 0.318, 0.125],
          [0.078, 0.258, 0.248],
          [0.088, 0.182, 0.285],
          [0.076, 0.12, 0.29],
        ],
        r0: 0.044,
        r1: 0.034,
        r2: 0.007,
        flat: 0.44,
        soft: true,
      },
      {
        pts: [
          [0.115, 0.305, 0.11],
          [0.148, 0.245, 0.224],
          [0.168, 0.17, 0.258],
          [0.162, 0.112, 0.264],
        ],
        r0: 0.044,
        r1: 0.035,
        r2: 0.008,
        flat: 0.45,
      },
      // Left & right temple framing locks curving cleanly down beside the brow
      {
        pts: [
          [-0.145, 0.29, 0.08],
          [-0.215, 0.22, 0.175],
          [-0.248, 0.135, 0.195],
          [-0.258, 0.062, 0.175],
        ],
        r0: 0.046,
        r1: 0.038,
        r2: 0.01,
        flat: 0.48,
      },
      {
        pts: [
          [0.145, 0.29, 0.08],
          [0.215, 0.22, 0.175],
          [0.248, 0.135, 0.195],
          [0.258, 0.062, 0.175],
        ],
        r0: 0.046,
        r1: 0.038,
        r2: 0.01,
        flat: 0.48,
      },
      // Two subtle smooth crown flow strands lying naturally over top-front for soft layered texture
      {
        pts: [
          [-0.04, 0.34, -0.08],
          [-0.1, 0.335, 0.05],
          [-0.16, 0.275, 0.175],
          [-0.195, 0.2, 0.222],
        ],
        r0: 0.042,
        r1: 0.038,
        r2: 0.012,
        flat: 0.42,
        soft: true,
      },
      {
        pts: [
          [0.03, 0.342, -0.08],
          [0.095, 0.335, 0.05],
          [0.16, 0.275, 0.175],
          [0.195, 0.2, 0.222],
        ],
        r0: 0.042,
        r1: 0.038,
        r2: 0.012,
        flat: 0.42,
        soft: true,
      },
    ];

    for (const s of strandSpecs) {
      const strandGeo = createHairStrandGeometry(s.pts, s.r0, s.r1, s.r2, s.flat ?? 0.46);
      const strandMesh = new THREE.Mesh(strandGeo, s.soft ? hairStrandMat : hairMat);
      strandMesh.castShadow = true;
      hairGroup.add(strandMesh);
    }

    // --- ICONIC YELLOW FLOWER SUNGLASSES ---
    this.glassesGroup = new THREE.Group();
    this.glassesGroup.position.set(0, 0.255, 0.292);
    this.headGroup.add(this.glassesGroup);

    const flowerYellowMat = new THREE.MeshStandardMaterial({
      color: '#f5c71a',
      emissive: '#4d3900',
      emissiveIntensity: 0.12,
      roughness: 0.36,
      metalness: 0.06,
    });
    const mirrorLensMat = new THREE.MeshStandardMaterial({
      color: '#8da1b2',
      emissive: '#22303c',
      emissiveIntensity: 0.18,
      roughness: 0.12,
      metalness: 0.88,
    });
    const lensHighlightMat = new THREE.MeshBasicMaterial({
      color: '#eef6ff',
      transparent: true,
      opacity: 0.52,
    });

    const petalGeo = new THREE.SphereGeometry(0.044, 10, 8);
    const lensGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.02, 20);
    const rimGeo = new THREE.TorusGeometry(0.076, 0.017, 8, 22);

    for (const side of [-1, 1]) {
      const flowerFrame = new THREE.Group();
      flowerFrame.position.set(side * 0.122, 0, 0);

      // 8 chunky rounded daisy petals around each lens!
      for (let p = 0; p < 8; p++) {
        const ang = (p / 8) * Math.PI * 2 + Math.PI / 8;
        const petal = new THREE.Mesh(petalGeo, flowerYellowMat);
        petal.position.set(Math.cos(ang) * 0.088, Math.sin(ang) * 0.088, -0.002);
        petal.scale.set(1.06, 1.06, 0.56);
        petal.castShadow = true;
        flowerFrame.add(petal);
      }

      const rim = new THREE.Mesh(rimGeo, flowerYellowMat);
      rim.castShadow = true;
      flowerFrame.add(rim);

      const lens = new THREE.Mesh(lensGeo, mirrorLensMat);
      lens.rotation.x = Math.PI / 2;
      flowerFrame.add(lens);

      // Subtle glossy reflection glint on mirrored lens
      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), lensHighlightMat);
      glint.position.set(-0.024, 0.025, 0.012);
      flowerFrame.add(glint);

      // Yellow temple arm running back to each ear
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.32), flowerYellowMat);
      arm.position.set(side * 0.128, 0.015, -0.155);
      arm.rotation.y = side * 0.12;
      flowerFrame.add(arm);

      this.glassesGroup.add(flowerFrame);
    }

    // Yellow nose bridge connecting the two flowers
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.028, 0.024), flowerYellowMat);
    bridge.position.set(0, 0.01, 0);
    this.glassesGroup.add(bridge);

    // --- ARMS (Padded matte-black parka sleeves + warm peach hands) ---
    const buildArm = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.35, 0.24, 0);

      const sleeve = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.104, 0.38, 8, 14),
        jacketSleeveMat
      );
      sleeve.position.y = -0.23;
      sleeve.castShadow = true;
      pivot.add(sleeve);

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.076, 0.065, 12), jacketCollarMat);
      cuff.position.y = -0.44;
      pivot.add(cuff);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.074, 12, 10), skinMat);
      hand.position.y = -0.5;
      hand.castShadow = true;
      pivot.add(hand);

      return pivot;
    };
    this.leftArmPivot = buildArm(1);
    this.rightArmPivot = buildArm(-1);
    this.bodyGroup.add(this.leftArmPivot, this.rightArmPivot);

    // --- GLOWING 3D SMARTPHONE (held up when lying on the bed scrolling his phone!) ---
    this.phoneGroup = new THREE.Group();
    this.phoneGroup.position.set(0.14, -0.52, 0.06);
    // Counter-rotate X so when rightArmX ≈ -1.42, the screen faces directly down at his eyes!
    this.phoneGroup.rotation.set(1.24, -0.16, 0.14);
    const phoneBodyMat = new THREE.MeshStandardMaterial({
      color: '#1b1f29',
      roughness: 0.35,
      metalness: 0.45,
    });
    const phoneScreenCanvas = document.createElement('canvas');
    phoneScreenCanvas.width = 64;
    phoneScreenCanvas.height = 128;
    const pCtx = phoneScreenCanvas.getContext('2d')!;
    const pGrad = pCtx.createLinearGradient(0, 0, 0, 128);
    pGrad.addColorStop(0, '#c8e8ff');
    pGrad.addColorStop(0.5, '#f2f7ff');
    pGrad.addColorStop(1, '#ffe4ef');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 64, 128);
    pCtx.fillStyle = '#3b82f6';
    pCtx.fillRect(8, 14, 48, 34);
    pCtx.fillStyle = '#94a3b8';
    pCtx.fillRect(8, 58, 38, 6);
    pCtx.fillRect(8, 70, 46, 6);
    pCtx.fillStyle = '#f472b6';
    pCtx.fillRect(8, 86, 48, 24);
    const phoneScreenTex = new THREE.CanvasTexture(phoneScreenCanvas);
    phoneScreenTex.colorSpace = THREE.SRGBColorSpace;
    const phoneScreenMat = new THREE.MeshStandardMaterial({
      map: phoneScreenTex,
      emissive: '#9fd8ff',
      emissiveMap: phoneScreenTex,
      emissiveIntensity: 0.92,
      roughness: 0.15,
    });
    const phoneShell = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.21, 0.018), phoneBodyMat);
    phoneShell.castShadow = true;
    const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.094, 0.184), phoneScreenMat);
    phoneScreen.position.z = -0.0105;
    phoneScreen.rotation.y = Math.PI; // faces back toward his eyes when arm is raised!
    this.phoneFlashMat = new THREE.MeshBasicMaterial({
      color: '#fffef2',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    this.phoneFlashMesh = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), this.phoneFlashMat);
    this.phoneFlashMesh.position.set(0, 0.05, 0.025);
    this.phoneFlashMesh.visible = false;
    this.phoneGroup.add(phoneShell, phoneScreen, this.phoneFlashMesh);
    this.phoneGroup.visible = false;
    this.rightArmPivot.add(this.phoneGroup);

    // --- TILTED PUFFY WHITE CHEF TOQUE HAT (shown when 王柏然 is cooking weird food!) ---
    this.chefHatGroup = new THREE.Group();
    this.chefHatGroup.position.set(0, 0.56, -0.01);
    this.chefHatGroup.rotation.z = -0.1;
    const chefWhiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72 });
    const chefBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.25, 0.14, 18),
      chefWhiteMat
    );
    chefBand.position.y = 0.06;
    chefBand.castShadow = true;
    const chefPuffMain = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), chefWhiteMat);
    chefPuffMain.position.y = 0.26;
    chefPuffMain.scale.set(1.12, 0.85, 1.05);
    chefPuffMain.castShadow = true;
    this.chefHatGroup.add(chefBand, chefPuffMain);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), chefWhiteMat);
      puff.position.set(Math.cos(a) * 0.15, 0.3, Math.sin(a) * 0.15);
      this.chefHatGroup.add(puff);
    }
    this.chefHatGroup.visible = false;
    this.headGroup.add(this.chefHatGroup);

    // --- WOODEN COOKING LADLE WITH GLOWING GREEN MYSTERY DROP (for 'weirdCook' pose!) ---
    this.ladleGroup = new THREE.Group();
    this.ladleGroup.position.set(0.02, -0.52, 0.08);
    this.ladleGroup.rotation.set(Math.PI * 0.42, 0, 0.08);
    const ladleWoodMat = new THREE.MeshStandardMaterial({ color: '#c89258', roughness: 0.7 });
    const ladleHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.018, 0.56, 8),
      ladleWoodMat
    );
    ladleHandle.position.y = 0.24;
    const ladleBowl = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), ladleWoodMat);
    ladleBowl.scale.set(1.1, 0.52, 1.15);
    ladleBowl.position.set(0, 0.53, 0.02);
    const mysteryGoo = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 10, 8),
      new THREE.MeshStandardMaterial({
        color: '#84f043',
        emissive: '#47b818',
        emissiveIntensity: 0.65,
        roughness: 0.25,
      })
    );
    mysteryGoo.position.set(0, 0.56, 0.02);
    mysteryGoo.scale.set(1, 0.55, 1);
    this.ladleGroup.add(ladleHandle, ladleBowl, mysteryGoo);
    this.ladleGroup.visible = false;
    this.rightArmPivot.add(this.ladleGroup);

    // --- WARM WOODEN CHOPSTICKS (for 'diningEat' seated dining pose!) ---
    this.chopsticksGroup = new THREE.Group();
    this.chopsticksGroup.position.set(0.02, -0.51, 0.06);
    this.chopsticksGroup.rotation.set(Math.PI * 0.45, 0, -0.12);
    for (const offset of [-0.015, 0.015]) {
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.009, 0.34, 6),
        ladleWoodMat
      );
      stick.position.set(offset, 0.14, 0);
      stick.rotation.z = offset * 1.4;
      this.chopsticksGroup.add(stick);
    }
    this.chopsticksGroup.visible = false;
    this.rightArmPivot.add(this.chopsticksGroup);

    // --- LEGS (Dark trousers + cozy sneakers) ---
    const buildLeg = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.145, -0.34, 0);

      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.102, 0.4, 8, 14), pantsMat);
      leg.position.y = -0.26;
      leg.castShadow = true;
      pivot.add(leg);

      // Comfy sneaker
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.27), shoeMat);
      shoe.position.set(0, -0.56, 0.045);
      shoe.castShadow = true;
      pivot.add(shoe);

      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.036, 0.285), shoeAccentMat);
      sole.position.set(0, -0.61, 0.045);
      pivot.add(sole);

      return pivot;
    };
    this.leftLegPivot = buildLeg(1);
    this.rightLegPivot = buildLeg(-1);
    this.bodyGroup.add(this.leftLegPivot, this.rightLegPivot);

    // --- COMIC KICK-IMPACT STAR BURST PARTICLES ---
    this.hitBurstGroup = new THREE.Group();
    this.hitBurstGroup.visible = false;
    this.root.add(this.hitBurstGroup);

    const starGeo = new THREE.OctahedronGeometry(0.085, 0);
    const starColors = ['#ffdc3d', '#ff8c42', '#fff3a1', '#6ce0ff'];
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: starColors[i % starColors.length],
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(starGeo, mat);
      this.hitBurstGroup.add(mesh);
      this.hitStars.push({
        mesh,
        mat,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.55,
      });
    }

    // --- FLOATING DIALOGUE CLOUD ---
    this.dialogueCloud = new DialogueCloud('founderWang', '#232730', 1.1, 7);
    this.dialogueCloud.sprite.position.set(0, 2.88, 0);
    this.root.add(this.dialogueCloud.sprite);

    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && (obj as THREE.Mesh).castShadow) {
        this.shadowCasters.push(obj as THREE.Mesh);
      }
    });
  }

  private readonly shadowCasters: THREE.Mesh[] = [];
  private shadowsEnabled = true;

  public setShadowsEnabled(enabled: boolean): void {
    if (this.shadowsEnabled === enabled) return;
    this.shadowsEnabled = enabled;
    for (let i = 0; i < this.shadowCasters.length; i++) {
      this.shadowCasters[i].castShadow = enabled;
    }
  }

  /** Triggers a funny shin-kick flinch + comic star burst whenever a bunny kicks him to say hi! */
  public triggerKickReaction(): void {
    this.flinchTimer = 0.52;
    this.flinchDir = -this.flinchDir;

    this.hitBurstGroup.visible = true;
    for (let i = 0; i < this.hitStars.length; i++) {
      const s = this.hitStars[i];
      const ang = (i / this.hitStars.length) * Math.PI * 2 + Math.random() * 0.35;
      const spd = 1.6 + Math.random() * 1.9;
      s.mesh.position.set(0, 0.58 + (Math.random() - 0.5) * 0.25, 0.15);
      s.vel.set(Math.cos(ang) * spd, 1.8 + Math.random() * 1.8, Math.sin(ang) * spd);
      s.life = 0.001;
      s.maxLife = 0.42 + Math.random() * 0.22;
      s.mat.opacity = 1;
    }
  }

  /** Selects which hand holds the 3D smartphone during 'phonePhoto' (e.g. the outer basket-side hand). */
  public setPhoneHand(side: 'left' | 'right'): void {
    this.phoneHandSide = side;
  }

  /** Triggers a brief bright flash pulse on his 3D smartphone when snapping a photo/selfie. */
  public triggerPhoneFlash(): void {
    this.phoneFlashTimer = 0.24;
  }

  public update(opts: FounderWangUpdateOptions): void {
    const {
      dt,
      elapsed,
      pose,
      moveSpeed = 0,
      tumblePitch,
      rowingPull = 0,
      actionProgress = 0,
    } = opts;
    this.animTime += dt;

    if (this.flinchTimer > 0) {
      this.flinchTimer = Math.max(0, this.flinchTimer - dt);
    }
    const flinchFrac = this.flinchTimer / 0.52;
    const isFlinching = flinchFrac > 0.01;

    // Update comic star burst particles
    if (this.hitBurstGroup.visible) {
      let anyAlive = false;
      for (const s of this.hitStars) {
        if (s.life <= 0) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.life = 0;
          s.mat.opacity = 0;
          s.mesh.scale.setScalar(0.001);
          continue;
        }
        anyAlive = true;
        s.vel.y -= 6.5 * dt;
        s.mesh.position.addScaledVector(s.vel, dt);
        s.mesh.rotation.x += dt * 11;
        s.mesh.rotation.y += dt * 9;
        const p = s.life / s.maxLife;
        s.mat.opacity = 1 - p;
        s.mesh.scale.setScalar(0.6 + Math.sin(p * Math.PI) * 0.9);
      }
      if (!anyAlive) {
        this.hitBurstGroup.visible = false;
      }
    }

    // Mouth expression: surprised "O" when getting kicked/panicked, or big beaming smile for photos!
    const isPanicked =
      isFlinching ||
      pose === 'treadmillSprint' ||
      pose === 'treadmillFallen' ||
      tumblePitch !== undefined;
    const isPhotoSmile =
      (pose === 'photoSmile' ||
        pose === 'champagneWatch' ||
        pose === 'champagneReceive' ||
        pose === 'champagneToast' ||
        pose === 'champagneSip') &&
      !isPanicked;
    this.mouthSmile.visible = !isPanicked && !isPhotoSmile;
    this.mouthShock.visible = isPanicked;
    this.mouthBigSmile.visible = isPhotoSmile;

    // Base animation targets
    const isLying =
      pose === 'bedPhone' ||
      pose === 'lieAurora' ||
      pose === 'sofaTv' ||
      pose === 'treadmillFallen';
    if (tumblePitch !== undefined) {
      this.lieAngle = tumblePitch;
      this.visualRoot.rotation.x = tumblePitch;
    } else {
      const targetLie = isLying ? -Math.PI / 2 : 0;
      this.lieAngle = THREE.MathUtils.lerp(this.lieAngle, targetLie, 1 - Math.exp(-12 * dt));
      this.visualRoot.rotation.x = this.lieAngle;
    }
    this.dialogueCloud.setVerticalOffset(isLying || tumblePitch !== undefined ? -1.25 : 0);

    const showPhone = pose === 'bedPhone' || pose === 'phonePhoto' || pose === 'phoneSelfie';
    const targetPhonePivot =
      pose === 'phonePhoto' && this.phoneHandSide === 'left'
        ? this.leftArmPivot
        : this.rightArmPivot;
    if (this.phoneGroup.parent !== targetPhonePivot) {
      targetPhonePivot.add(this.phoneGroup);
    }
    this.phoneGroup.visible = showPhone;
    if (pose === 'phonePhoto') {
      const isLeftHand = this.phoneHandSide === 'left';
      this.phoneGroup.position.set(isLeftHand ? -0.06 : 0.06, -0.54, 0.04);
      this.phoneGroup.rotation.set(Math.PI / 2, 0, 0);
    } else if (pose === 'phoneSelfie') {
      this.phoneGroup.position.set(0.05, -0.55, 0.04);
      this.phoneGroup.rotation.set(Math.PI / 2 + 0.28, 0, 0);
    } else if (pose === 'bedPhone') {
      this.phoneGroup.position.set(0.14, -0.52, 0.06);
      this.phoneGroup.rotation.set(1.24, -0.16, 0.14);
    }
    if (this.phoneFlashTimer > 0) {
      this.phoneFlashTimer = Math.max(0, this.phoneFlashTimer - dt);
      const flashAlpha = this.phoneFlashTimer / 0.24;
      this.phoneFlashMesh.visible = showPhone;
      this.phoneFlashMesh.scale.setScalar(0.8 + (1 - flashAlpha) * 1.6);
      this.phoneFlashMat.opacity = flashAlpha * 0.92;
      this.phoneFlashMesh.position.z = pose === 'phoneSelfie' ? -0.025 : 0.025;
    } else if (this.phoneFlashMesh.visible) {
      this.phoneFlashMesh.visible = false;
      this.phoneFlashMat.opacity = 0;
    }
    this.chefHatGroup.visible = pose === 'weirdCook';
    this.ladleGroup.visible = pose === 'weirdCook';
    this.chopsticksGroup.visible = pose === 'diningEat';

    let bodyY = 1.02;
    let bodyRotX = 0;
    let bodyRotY = 0;
    let bodyRotZ = 0;
    let headRotX = 0;
    let headRotY = 0;
    let headRotZ = 0;
    let leftArmX = 0;
    let leftArmZ = 0.16;
    let rightArmX = 0;
    let rightArmZ = -0.16;
    let leftLegX = 0;
    let rightLegX = 0;
    let leftLegZ = 0;
    let rightLegZ = 0;

    if (pose === 'fenceVault') {
      // Iconic "黑社會" 東莞仔跨欄 (Dongguan-zai one-handed horizontal side-vault over the railing!):
      // 0.00-0.16: brisk plant & launch with right hand reaching onto the top rail
      // 0.16-0.76: slick sideways horizontal vault over the rail with both legs kicked out & left arm sweeping up
      // 0.76-1.00: crisp athletic landing & cool stride-out
      const p = THREE.MathUtils.clamp(actionProgress, 0, 1);
      if (p < 0.16) {
        const u = p / 0.16;
        bodyY = 1.02 - Math.sin(u * Math.PI) * 0.12;
        bodyRotX = 0.28 * u;
        bodyRotZ = 0.22 * u;
        bodyRotY = 0.18 * u;
        headRotX = -0.14 * u;
        headRotZ = -0.12 * u;
        rightArmX = -1.38 * u;
        rightArmZ = -0.35 * u - 0.16 * (1 - u);
        leftArmX = 0.35 * u;
        leftArmZ = 0.16 + 0.35 * u;
        leftLegX = -0.45 * u;
        rightLegX = 0.42 * u;
      } else if (p < 0.78) {
        const u = (p - 0.16) / 0.62;
        const peak = Math.sin(u * Math.PI);
        const scissor = Math.sin(u * Math.PI * 1.4 - 0.3);
        bodyY = 1.06 + peak * 0.08;
        // Dramatic ~68° sideways horizontal swing over the fence!
        bodyRotZ = 0.22 + peak * 1.02;
        bodyRotY = 0.18 + peak * 0.36;
        bodyRotX = 0.22 * (1 - peak) - 0.08 * peak;
        // Head stays level & coolly focused ahead with his yellow sunglasses!
        headRotZ = -bodyRotZ * 0.52;
        headRotY = -0.24 * peak;
        headRotX = -0.06;
        // Right hand planted firmly downward on the top fence rail as pivot!
        rightArmX = -0.42 + (1 - peak) * -0.5;
        rightArmZ = -0.45 - peak * 0.92;
        // Left arm sweeps up/back stylishly for counterbalance!
        leftArmX = -1.65 * peak - 0.25 * (1 - peak);
        leftArmZ = 0.5 + peak * 0.58;
        // Both legs kick cleanly sideways over the top rail in a classic speed-vault scissor!
        leftLegX = -0.52 * peak + scissor * 0.22;
        rightLegX = -0.18 * peak - scissor * 0.26;
        leftLegZ = -0.32 * peak;
        rightLegZ = -0.14 * peak;
      } else {
        const u = (p - 0.78) / 0.22;
        const absorb = Math.sin(u * Math.PI);
        bodyY = 1.02 - absorb * 0.14;
        bodyRotZ = 0.22 * (1 - u);
        bodyRotY = 0.18 * (1 - u);
        bodyRotX = 0.18 * absorb;
        headRotZ = -0.1 * (1 - u);
        rightArmX = -0.55 * (1 - u) + 0.15 * absorb;
        rightArmZ = -0.42 * (1 - u) - 0.16 * u;
        leftArmX = -0.35 * (1 - u) - 0.2 * absorb;
        leftArmZ = 0.45 * (1 - u) + 0.16 * u;
        leftLegX = -0.36 * absorb;
        rightLegX = 0.28 * absorb;
      }
    } else if (pose === 'boardHop') {
      // Cute enthusiastic bouncy hop over the wicker basket rim into the hot air balloon!
      const p = THREE.MathUtils.clamp(actionProgress, 0, 1);
      if (p < 0.2) {
        const u = p / 0.2;
        const dip = Math.sin(u * Math.PI);
        bodyY = 1.02 - dip * 0.16;
        bodyRotX = dip * 0.24;
        bodyRotZ = Math.sin(u * Math.PI * 2) * 0.08;
        leftArmX = dip * 0.45;
        rightArmX = dip * 0.45;
        leftArmZ = 0.24 + dip * 0.18;
        rightArmZ = -0.24 - dip * 0.18;
        leftLegX = -dip * 0.35;
        rightLegX = -dip * 0.35;
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        const arc = Math.sin(u * Math.PI);
        const kick = Math.sin(u * Math.PI * 3);
        bodyY = 1.02 + arc * 0.08;
        bodyRotX = 0.18 * arc;
        bodyRotZ = Math.sin(u * Math.PI * 2) * 0.12;
        headRotX = -0.14 * arc;
        headRotZ = Math.sin(u * Math.PI * 2) * 0.12;
        // Both arms flung up cheerfully like jumping into a cozy basket!
        leftArmX = -2.35 * arc - 0.35 * (1 - arc);
        rightArmX = -2.35 * arc - 0.35 * (1 - arc);
        leftArmZ = 0.48 + arc * 0.22;
        rightArmZ = -0.48 - arc * 0.22;
        // Cute tucked & kicking feet mid-air!
        leftLegX = -0.62 * arc + kick * 0.24;
        rightLegX = -0.62 * arc - kick * 0.24;
        leftLegZ = 0.12 * arc;
        rightLegZ = -0.12 * arc;
      } else {
        const u = (p - 0.8) / 0.2;
        const bounce = Math.sin(u * Math.PI);
        bodyY = 1.02 - bounce * 0.12;
        bodyRotX = bounce * 0.1;
        headRotZ = Math.sin(u * Math.PI * 2) * 0.08;
        leftArmX = -0.65 * (1 - u);
        rightArmX = -2.15 * (1 - u) - 0.2 * u;
        leftArmZ = 0.32;
        rightArmZ = -0.32 + Math.sin(elapsed * 12) * 0.16 * (1 - u);
        leftLegX = -0.22 * bounce;
        rightLegX = -0.22 * bounce;
      }
    } else if (
      pose === 'walk' ||
      pose === 'holdHandWalk' ||
      pose === 'leave' ||
      pose === 'treadmillWalk' ||
      pose === 'treadmillSprint'
    ) {
      const isTurbo = pose === 'treadmillSprint';
      const rate = isTurbo
        ? 22.0
        : pose === 'treadmillWalk'
          ? 7.6
          : Math.max(5.5, moveSpeed * 3.1);
      this.walkPhase += dt * rate;
      const swing = Math.sin(this.walkPhase);
      bodyY = 1.02 + Math.abs(swing) * (isTurbo ? 0.14 : pose === 'treadmillWalk' ? 0.065 : 0.055);
      bodyRotZ = swing * (isTurbo ? 0.14 : 0.04);
      bodyRotX = isTurbo ? -0.18 : pose === 'treadmillWalk' ? 0.08 : 0.04;
      leftLegX = swing * (isTurbo ? 1.15 : pose === 'treadmillWalk' ? 0.62 : 0.56);
      rightLegX = -swing * (isTurbo ? 1.15 : pose === 'treadmillWalk' ? 0.62 : 0.56);
      if (isTurbo) {
        // Panicked arms flailing wildly trying not to fly off the turbo treadmill!
        leftArmX = -1.75 + swing * 0.65;
        rightArmX = -1.75 - swing * 0.65;
        leftArmZ = 0.72;
        rightArmZ = -0.72;
        headRotX = -0.14;
        headRotZ = swing * 0.14;
      } else if (pose === 'holdHandWalk') {
        // Walking side-by-side holding 梁敏嬋's hand with his left arm (he walks on the right side)
        leftArmX = -0.34 + swing * 0.12;
        leftArmZ = 0.34;
        rightArmX = swing * 0.36;
        rightArmZ = -0.18;
        headRotY = 0.18 + Math.sin(elapsed * 1.4) * 0.14;
        headRotZ = 0.04;
      } else {
        leftArmX = pose === 'treadmillWalk' ? -0.35 - swing * 0.42 : -swing * 0.45;
        rightArmX = pose === 'treadmillWalk' ? -0.35 + swing * 0.42 : swing * 0.45;
        headRotY =
          pose === 'treadmillWalk'
            ? Math.sin(elapsed * 1.1) * 0.12
            : Math.sin(elapsed * 1.4) * 0.24;
      }
      if (pose === 'leave') {
        // Wave goodbye while strolling away!
        rightArmX = -2.45;
        rightArmZ = -0.35 + Math.sin(elapsed * 11) * 0.28;
      }
    } else if (pose === 'treadmillFallen') {
      // Sprawled comically on the wooden floor after rolling off the sped-up treadmill!
      const flail = Math.sin(elapsed * 11.5);
      bodyY = 1.02;
      bodyRotZ = flail * 0.07;
      headRotZ = -flail * 0.16;
      headRotX = 0.15;
      leftArmX = -1.05 + flail * 0.35;
      rightArmX = -1.05 - flail * 0.35;
      leftArmZ = 0.68;
      rightArmZ = -0.68;
      leftLegX = -0.25 + flail * 0.3;
      rightLegX = -0.25 - flail * 0.3;
    } else if (pose === 'lieAurora') {
      // Lying relaxed on his back in the Aurora Glass Igloo watching/releasing the Northern Lights!
      bodyY = 1.02 + Math.sin(elapsed * 1.8) * 0.012;
      headRotX = 0.06 + Math.sin(elapsed * 1.0) * 0.05;
      headRotY = Math.sin(elapsed * 0.8) * 0.22;
      // Right arm tucked lazily behind head, left arm reaching gently toward the aurora sky
      rightArmX = -2.45;
      rightArmZ = -0.35;
      leftArmX = -1.32 + Math.sin(elapsed * 1.6) * 0.14;
      leftArmZ = 0.22 + Math.cos(elapsed * 1.3) * 0.08;
      leftLegX = -0.14 + Math.sin(elapsed * 1.5) * 0.05;
      rightLegX = 0.06;
    } else if (pose === 'boatRow') {
      // Seated in the Big Lake rowboat pulling both oars smoothly in rhythm!
      bodyY = 0.78 + Math.abs(rowingPull) * 0.018;
      bodyRotX = 0.08 - rowingPull * 0.16;
      headRotY = Math.sin(elapsed * 1.1) * 0.24;
      headRotX = -0.04 + rowingPull * 0.06;
      leftLegX = -1.42;
      rightLegX = -1.42;
      leftArmX = -1.08 - rowingPull * 0.44;
      rightArmX = -1.08 - rowingPull * 0.44;
      leftArmZ = 0.32;
      rightArmZ = -0.32;
    } else if (pose === 'bedPhone') {
      // Lying cozily on his back scrolling his glowing smartphone!
      const scrollTap = Math.sin(elapsed * 7.5);
      bodyY = 1.02 + Math.sin(elapsed * 1.8) * 0.012;
      headRotX = 0.22 + Math.sin(elapsed * 2.1) * 0.04;
      headRotY = Math.sin(elapsed * 1.3) * 0.08;
      // Both arms raised holding the phone in front of his face, right thumb tapping!
      rightArmX = -1.42 + scrollTap * 0.04;
      rightArmZ = 0.26;
      leftArmX = -1.36 - scrollTap * 0.03;
      leftArmZ = -0.28;
      leftLegX = -0.18 + Math.sin(elapsed * 1.6) * 0.06;
      rightLegX = 0.06;
    } else if (pose === 'sofaTv') {
      // Lounging lazily along the sofa tilted toward the TV watching aliens!
      const chuckle = Math.sin(elapsed * 2.4);
      bodyY = 1.02 + chuckle * 0.012;
      bodyRotY = 0.46; // angled toward +X (the living room TV!)
      headRotY = 0.34 + Math.sin(elapsed * 1.5) * 0.08;
      headRotX = 0.24;
      // Left arm tucked lazily behind head, right arm resting on tummy/remote
      leftArmX = -2.55;
      leftArmZ = 0.42;
      rightArmX = -0.58 + Math.sin(elapsed * 1.9) * 0.08;
      rightArmZ = 0.24;
      leftLegX = -0.22;
      rightLegX = 0.08 + Math.sin(elapsed * 1.7) * 0.06;
    } else if (pose === 'diningEat') {
      // Cozy seated dining & chatting pose at the kitchen table!
      const eatCycle = (elapsed * 0.72) % 1;
      const lift =
        eatCycle > 0.16 && eatCycle < 0.62
          ? Math.sin(((eatCycle - 0.16) / 0.46) * Math.PI)
          : 0;
      const chatGesture = Math.sin(elapsed * 3.4);
      bodyY = 0.78 + Math.sin(elapsed * 2.2) * 0.012;
      bodyRotX = 0.08 + lift * 0.05;
      headRotY = Math.sin(elapsed * 1.45) * 0.34;
      headRotX = 0.06 - lift * 0.1;
      headRotZ = Math.sin(elapsed * 2.1) * 0.07;
      // Legs bent neatly forward on the dining chair
      leftLegX = -1.42;
      rightLegX = -1.42;
      // Right hand lifts chopsticks to eat, left hand gestures warmly while chatting!
      rightArmX = THREE.MathUtils.lerp(-0.92, -1.58, lift);
      rightArmZ = THREE.MathUtils.lerp(-0.14, 0.24, lift);
      leftArmX = -0.85 + chatGesture * 0.16;
      leftArmZ = 0.26 + Math.abs(chatGesture) * 0.1;
    } else if (pose === 'weirdCook') {
      // Proudly stirring a bubbling neon mystery pot at the stove & glancing back at the rabbits!
      const stir = Math.sin(elapsed * 6.8);
      const stirCos = Math.cos(elapsed * 6.8);
      const lookBackCycle = (elapsed * 0.26) % 1;
      const glancingBack = lookBackCycle > 0.68 && lookBackCycle < 0.94;
      bodyY = 1.02 + Math.abs(stir) * 0.025;
      bodyRotX = 0.08;
      bodyRotY = glancingBack ? 0.55 : Math.sin(elapsed * 1.6) * 0.08;
      bodyRotZ = stir * 0.045;
      headRotY = glancingBack ? 0.78 : Math.sin(elapsed * 2.2) * 0.16;
      headRotX = glancingBack ? -0.04 : 0.14;
      headRotZ = stirCos * 0.06;
      // Right hand stirs vigorously in big circles, left hand sprinkles mystery seasoning!
      rightArmX = -1.28 + stir * 0.24;
      rightArmZ = -0.14 + stirCos * 0.22;
      leftArmX = -1.12 + Math.sin(elapsed * 11.5) * 0.16;
      leftArmZ = 0.28 + Math.sin(elapsed * 5.2) * 0.12;
    } else if (pose === 'photoSmile') {
      // Big beaming happy laugh & cheerful camera pose when someone takes a photo of the couple!
      const laughBob = Math.abs(Math.sin(elapsed * 4.4));
      bodyY = 1.02 + laughBob * 0.024;
      bodyRotZ = Math.sin(elapsed * 2.4) * 0.025;
      headRotX = -0.05;
      headRotY = 0;
      headRotZ = -0.07 + Math.sin(elapsed * 2.5) * 0.03;
      leftArmX = -2.35;
      leftArmZ = 0.34 + Math.sin(elapsed * 7.4) * 0.18;
      rightArmX = -0.35;
      rightArmZ = -0.22;
    } else if (pose === 'phonePhoto') {
      // Holding up his smartphone with the outer (basket-rim) hand trying to photograph 梁敏嬋!
      const sway = Math.sin(elapsed * 3.8);
      const isLeftHand = this.phoneHandSide === 'left';
      bodyY = 1.02 + Math.sin(elapsed * 2.6) * 0.018;
      bodyRotX = 0.08 + Math.sin(elapsed * 2.2) * 0.03;
      bodyRotZ = (isLeftHand ? -0.07 : 0.07) + sway * 0.05;
      headRotX = -0.04;
      headRotY = sway * 0.08;
      headRotZ = -sway * 0.08;
      if (isLeftHand) {
        leftArmX = -1.56 + Math.sin(elapsed * 5.2) * 0.07;
        leftArmZ = 0.24 + sway * 0.06;
        rightArmX = -0.32;
        rightArmZ = -0.24;
      } else {
        rightArmX = -1.56 + Math.sin(elapsed * 5.2) * 0.07;
        rightArmZ = -0.24 + sway * 0.06;
        leftArmX = -0.32;
        leftArmZ = 0.24;
      }
    } else if (pose === 'phoneSelfie') {
      // Extending his right arm outward/upward for a balloon couple selfie (wobbling in the breeze!)
      const wobble = Math.sin(elapsed * 5.6);
      bodyY = 1.02 + Math.abs(Math.sin(elapsed * 3.2)) * 0.022;
      bodyRotX = -0.04;
      bodyRotZ = -0.06 + wobble * 0.04;
      headRotX = -0.1;
      headRotY = -0.08 + Math.sin(elapsed * 2.6) * 0.06;
      headRotZ = -0.12 + wobble * 0.05;
      // Right arm stretched high/forward holding the phone; left arm cheerfully raised!
      rightArmX = -1.86 + wobble * 0.09;
      rightArmZ = -0.18 + Math.cos(elapsed * 4.4) * 0.08;
      leftArmX = -0.55;
      leftArmZ = 0.34;
    } else if (pose === 'champagneWatch') {
      // Excitedly watching & cheering as the player shakes & pops the champagne!
      const cheer = Math.abs(Math.sin(elapsed * 7.2));
      bodyY = 1.02 + cheer * 0.038;
      bodyRotZ = Math.sin(elapsed * 4.4) * 0.035;
      headRotX = -0.08;
      headRotZ = Math.sin(elapsed * 3.8) * 0.05;
      leftArmX = -1.45 - cheer * 0.35;
      leftArmZ = 0.36;
      rightArmX = -1.45 - cheer * 0.35;
      rightArmZ = -0.36;
    } else if (pose === 'champagneReceive') {
      // Holding his crystal champagne flute steadily forward to be poured!
      bodyY = 1.02 + Math.sin(elapsed * 2.8) * 0.014;
      bodyRotX = 0.04;
      headRotX = 0.04;
      headRotZ = -0.04;
      rightArmX = -1.32;
      rightArmZ = -0.14;
      leftArmX = -0.28;
      leftArmZ = 0.24;
    } else if (pose === 'champagneToast') {
      // Raising his filled champagne flute high & forward to clink ("乾杯!")!
      const cheerBob = Math.sin(elapsed * 6.0) * 0.025;
      bodyY = 1.02 + Math.abs(cheerBob) * 0.8;
      bodyRotX = -0.03;
      headRotX = -0.06;
      headRotZ = -0.06;
      rightArmX = -1.82 + cheerBob * 1.4;
      rightArmZ = -0.12;
      leftArmX = -0.42;
      leftArmZ = 0.34;
    } else if (pose === 'champagneSip') {
      // Happy celebratory sip from his champagne flute!
      bodyY = 1.02 + Math.sin(elapsed * 2.5) * 0.012;
      headRotX = -0.14;
      headRotZ = -0.04;
      rightArmX = -1.96;
      rightArmZ = 0.28;
      leftArmX = -0.3;
      leftArmZ = 0.24;
    } else if (pose === 'kissed') {
      // Happily flustered & melting with joy as 梁敏嬋 kisses him!
      const blushBounce = Math.abs(Math.sin(elapsed * 5.6));
      bodyY = 1.02 + blushBounce * 0.045;
      bodyRotX = -0.05;
      bodyRotZ = Math.sin(elapsed * 4.0) * 0.05;
      headRotX = 0.08;
      headRotZ = -0.14 + Math.sin(elapsed * 4.8) * 0.05;
      // Right hand bashfully touching his kissed cheek, left arm lifted happily!
      rightArmX = -1.65;
      rightArmZ = 0.34;
      leftArmX = -0.85 + Math.sin(elapsed * 6.0) * 0.16;
      leftArmZ = 0.42;
    } else if (pose === 'surrounded') {
      // Looking around amused & dizzy as all the rabbits circle around him!
      const bob = Math.sin(elapsed * 5.2);
      bodyY = 1.02 + Math.abs(bob) * 0.03;
      headRotY = Math.sin(elapsed * 3.4) * 0.55;
      headRotZ = Math.sin(elapsed * 2.5) * 0.1;
      leftArmX = -0.55 + Math.sin(elapsed * 4.2) * 0.14;
      leftArmZ = 0.52;
      rightArmX = -0.55 - Math.sin(elapsed * 4.2) * 0.14;
      rightArmZ = -0.52;
    } else if (pose === 'wave') {
      // Warm cheerful farewell wave
      bodyY = 1.02 + Math.sin(elapsed * 4.2) * 0.025;
      headRotZ = 0.08 * Math.sin(elapsed * 3.0);
      rightArmX = -2.55;
      rightArmZ = -0.32 + Math.sin(elapsed * 12.5) * 0.34;
      leftArmX = -0.2;
      leftArmZ = 0.26;
    } else {
      // Relaxed patrol idle
      bodyY = 1.02 + Math.sin(elapsed * 2.4) * 0.018;
      headRotY = Math.sin(elapsed * 1.2) * 0.2;
    }

    // Overlay punchy comedic flinch whenever kicked or bothered!
    if (isFlinching) {
      const punch = Math.sin(flinchFrac * Math.PI);
      if (isLying) {
        // Jolts up startled on the bed/sofa!
        bodyRotX += punch * 0.34;
        bodyRotZ += punch * 0.14 * this.flinchDir;
        headRotX += punch * 0.22;
        leftArmX = THREE.MathUtils.lerp(leftArmX, -1.9, punch);
        rightArmX = THREE.MathUtils.lerp(rightArmX, -1.9, punch);
        leftLegX = THREE.MathUtils.lerp(leftLegX, -0.55, punch);
        rightLegX = THREE.MathUtils.lerp(rightLegX, -0.35, punch);
      } else {
        bodyY += punch * 0.24;
        bodyRotX -= punch * 0.28;
        bodyRotZ += punch * 0.22 * this.flinchDir;
        headRotX -= punch * 0.2;
        headRotZ -= punch * 0.22 * this.flinchDir;
        leftArmX = THREE.MathUtils.lerp(leftArmX, -1.75, punch);
        rightArmX = THREE.MathUtils.lerp(rightArmX, -1.75, punch);
        leftArmZ = THREE.MathUtils.lerp(leftArmZ, 0.85, punch);
        rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.85, punch);
        // Lift the kicked shin!
        if (this.flinchDir > 0) {
          rightLegX = THREE.MathUtils.lerp(rightLegX, -0.78, punch);
        } else {
          leftLegX = THREE.MathUtils.lerp(leftLegX, -0.78, punch);
        }
      }
      // Subtle bounce on his yellow flower sunglasses!
      this.glassesGroup.position.y = 0.255 + punch * 0.028;
      this.glassesGroup.rotation.z = punch * 0.12 * this.flinchDir;
    } else {
      this.glassesGroup.position.y = THREE.MathUtils.lerp(
        this.glassesGroup.position.y,
        0.255,
        1 - Math.exp(-14 * dt)
      );
      this.glassesGroup.rotation.z = THREE.MathUtils.lerp(
        this.glassesGroup.rotation.z,
        0,
        1 - Math.exp(-14 * dt)
      );
    }

    const k = pose === 'fenceVault' || pose === 'boardHop' ? 1 - Math.exp(-22 * dt) : 1 - Math.exp(-13 * dt);
    this.bodyGroup.position.y = THREE.MathUtils.lerp(this.bodyGroup.position.y, bodyY, k);
    this.bodyGroup.rotation.x = THREE.MathUtils.lerp(this.bodyGroup.rotation.x, bodyRotX, k);
    this.bodyGroup.rotation.y = THREE.MathUtils.lerp(this.bodyGroup.rotation.y, bodyRotY, k);
    this.bodyGroup.rotation.z = THREE.MathUtils.lerp(this.bodyGroup.rotation.z, bodyRotZ, k);
    this.headGroup.rotation.x = THREE.MathUtils.lerp(this.headGroup.rotation.x, headRotX, k);
    this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, headRotY, k);
    this.headGroup.rotation.z = THREE.MathUtils.lerp(this.headGroup.rotation.z, headRotZ, k);
    this.leftArmPivot.rotation.x = THREE.MathUtils.lerp(this.leftArmPivot.rotation.x, leftArmX, k);
    this.leftArmPivot.rotation.z = THREE.MathUtils.lerp(this.leftArmPivot.rotation.z, leftArmZ, k);
    this.rightArmPivot.rotation.x = THREE.MathUtils.lerp(this.rightArmPivot.rotation.x, rightArmX, k);
    this.rightArmPivot.rotation.z = THREE.MathUtils.lerp(this.rightArmPivot.rotation.z, rightArmZ, k);
    this.leftLegPivot.rotation.x = THREE.MathUtils.lerp(this.leftLegPivot.rotation.x, leftLegX, k);
    this.rightLegPivot.rotation.x = THREE.MathUtils.lerp(this.rightLegPivot.rotation.x, rightLegX, k);
    this.leftLegPivot.rotation.z = THREE.MathUtils.lerp(this.leftLegPivot.rotation.z, leftLegZ, k);
    this.rightLegPivot.rotation.z = THREE.MathUtils.lerp(this.rightLegPivot.rotation.z, rightLegZ, k);

    if (this.champagneFluteGroup && this.champagneFluteVisible) {
      const targetFluteRotX =
        pose === 'champagneSip'
          ? Math.PI * 0.68
          : pose === 'champagneToast'
            ? Math.PI * 0.56
            : Math.PI * 0.42;
      this.champagneFluteGroup.rotation.x = THREE.MathUtils.lerp(
        this.champagneFluteGroup.rotation.x,
        targetFluteRotX,
        1 - Math.exp(-10 * dt)
      );
    }
  }

  /** Shows or hides a slender crystal champagne flute held in his right hand (lazily built). */
  public setChampagneFluteVisible(visible: boolean, fill = 0): void {
    this.champagneFluteVisible = visible;
    if (!visible) {
      if (this.champagneFluteGroup) this.champagneFluteGroup.visible = false;
      return;
    }
    if (!this.champagneFluteGroup) {
      const flute = new THREE.Group();
      flute.position.set(0.01, -0.5, 0.11);
      flute.rotation.set(Math.PI * 0.44, 0, 0.06);

      const glassMat = new THREE.MeshStandardMaterial({
        color: '#f2fbff',
        transparent: true,
        opacity: 0.46,
        roughness: 0.08,
        metalness: 0.18,
        depthWrite: false,
      });
      const rimMat = new THREE.MeshStandardMaterial({
        color: '#fff6d1',
        roughness: 0.2,
        metalness: 0.4,
      });
      const liquidMat = new THREE.MeshStandardMaterial({
        color: '#ffe073',
        emissive: '#f5b82e',
        emissiveIntensity: 0.45,
        roughness: 0.18,
      });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.01, 12), glassMat);
      base.position.y = -0.04;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.11, 8), glassMat);
      stem.position.y = 0.02;
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.023, 0.155, 12), glassMat);
      bowl.position.y = 0.145;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.004, 6, 14), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.222;

      const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.019, 0.12, 12), liquidMat);
      liquid.position.y = 0.082;
      liquid.visible = false;
      this.champagneFluteLiquidMesh = liquid;

      flute.add(base, stem, bowl, rim, liquid);
      this.rightArmPivot.add(flute);
      this.champagneFluteGroup = flute;
    }
    this.champagneFluteGroup.visible = true;
    this.setChampagneFluteFill(fill);
  }

  /** Updates the golden champagne fill level (0..1) inside his flute. */
  public setChampagneFluteFill(fill: number): void {
    this.champagneFluteFill = THREE.MathUtils.clamp(fill, 0, 1);
    if (!this.champagneFluteLiquidMesh) return;
    if (this.champagneFluteFill <= 0.02) {
      this.champagneFluteLiquidMesh.visible = false;
    } else {
      this.champagneFluteLiquidMesh.visible = true;
      const h = 0.12 * this.champagneFluteFill;
      this.champagneFluteLiquidMesh.scale.set(
        0.65 + 0.35 * this.champagneFluteFill,
        this.champagneFluteFill,
        0.65 + 0.35 * this.champagneFluteFill
      );
      this.champagneFluteLiquidMesh.position.y = 0.08 + h * 0.5;
    }
  }

  /** Returns the world-space center of his champagne flute rim (false if hidden). */
  public getChampagneFluteRimWorldPosition(out: THREE.Vector3): boolean {
    if (!this.champagneFluteGroup || !this.champagneFluteGroup.visible) return false;
    this.champagneFluteGroup.updateWorldMatrix(true, false);
    out.set(0, 0.222, 0).applyMatrix4(this.champagneFluteGroup.matrixWorld);
    return true;
  }

  /** Zero-PointLight warm face & skin glow when riding inside a lit hot air balloon basket at night. */
  public setBasketWarmGlow(amount: number): void {
    const clamped = THREE.MathUtils.clamp(amount, 0, 1);
    if (Math.abs(clamped - this.basketWarmGlow) < 0.01) return;
    this.basketWarmGlow = clamped;
    const active = clamped > 0.01;
    const targetEmissiveMap = active ? this.faceMat.map : null;
    if (this.faceMat.emissiveMap !== targetEmissiveMap) {
      this.faceMat.emissiveMap = targetEmissiveMap;
      this.faceMat.needsUpdate = true;
    }
    if (active) {
      this.faceMat.emissive.set('#ffebd0');
      this.faceMat.emissiveIntensity = clamped * 0.62;
      this.skinMat.emissive.set('#ffdfc0');
      this.skinMat.emissiveIntensity = clamped * 0.42;
    } else {
      this.faceMat.emissive.set('#000000');
      this.faceMat.emissiveIntensity = 0;
      this.skinMat.emissive.set('#000000');
      this.skinMat.emissiveIntensity = 0;
    }
  }
}
