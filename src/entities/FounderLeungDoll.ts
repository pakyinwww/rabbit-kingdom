import * as THREE from 'three';
import { createFabricMaterial } from '../config/performance';
import { ITEMS } from '../data/items';
import { getFabricBumpTexture } from '../textures/proceduralTextures';
import { DialogueCloud } from './DialogueCloud';

export type FounderLeungPose =
  | 'idle'
  | 'walk'
  | 'holdHandWalk'
  | 'waitLookUp'
  | 'scold'
  | 'kick'
  | 'boardHop'
  | 'rideHappy'
  | 'rideScold'
  | 'photoSmile'
  | 'champagneWatch'
  | 'champagneReceive'
  | 'champagneToast'
  | 'champagneSip'
  | 'kiss'
  | 'lieAurora'
  | 'boatSit'
  | 'clap';

export interface FounderLeungUpdateOptions {
  dt: number;
  elapsed: number;
  pose: FounderLeungPose;
  moveSpeed?: number;
  /** Normalized progress (0..1) for the cute 'boardHop' balloon boarding animation. */
  actionProgress?: number;
}

interface ScoldSparkParticle {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

/**
 * Generates the white textured eyelet/lace long-sleeve blouse texture from the reference photo:
 * soft warm ivory-white cotton, delicate diamond eyelet lace embroidery, subtle front bodice
 * pleats, and a delicate diagonal crossbody strap line.
 */
function createBlouseTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Soft warm ivory-white base
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#fcfaf7');
  grad.addColorStop(0.55, '#f5f1ec');
  grad.addColorStop(1, '#ebe6df');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle eyelet lace diamond lattice across the blouse
  ctx.strokeStyle = 'rgba(196, 186, 175, 0.34)';
  ctx.lineWidth = 1.6;
  const step = 28;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + step * 0.5, y + 3);
      ctx.lineTo(x + step - 3, y + step * 0.5);
      ctx.lineTo(x + step * 0.5, y + step - 3);
      ctx.lineTo(x + 3, y + step * 0.5);
      ctx.closePath();
      ctx.stroke();

      // Tiny eyelet dot in the center of each diamond
      ctx.fillStyle = 'rgba(182, 172, 162, 0.28)';
      ctx.beginPath();
      ctx.arc(x + step * 0.5, y + step * 0.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Front center (u = 0.5 -> x = 256) decorative lace yoke & soft vertical pleats
  const cx = 256;
  ctx.strokeStyle = 'rgba(218, 208, 198, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 58, 72);
  ctx.lineTo(cx, 178);
  ctx.lineTo(cx + 58, 72);
  ctx.stroke();

  // Gentle vertical pintuck lines down the front bodice
  ctx.strokeStyle = 'rgba(198, 188, 178, 0.42)';
  ctx.lineWidth = 2;
  for (const dx of [-36, -18, 18, 36]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, 145);
    ctx.lineTo(cx + dx, 480);
    ctx.stroke();
  }

  // Soft scalloped crew-neck trim
  ctx.strokeStyle = '#e2dbd2';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, 16, 48, 0.14 * Math.PI, 0.86 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a fair, warm peach-ivory face texture with soft rosy cheek blush.
 */
function createFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f6ceb7';
  ctx.fillRect(0, 0, 512, 512);

  const cx = 256;
  const drawBlush = (bx: number, by: number) => {
    const g = ctx.createRadialGradient(bx, by, 4, bx, by, 42);
    g.addColorStop(0, 'rgba(240, 142, 142, 0.42)');
    g.addColorStop(1, 'rgba(240, 142, 142, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, 42, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(cx - 56, 286);
  drawBlush(cx + 56, 286);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the signature highlighted chestnut-brown to warm honey-blonde hair texture
 * from the photo: darker brown roots transitioning smoothly into golden-ash blonde streaks & ends.
 */
function createHighlightedHairTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Smooth root-to-tip ombre gradient (dark chestnut roots -> warm caramel -> soft honey-blonde ends)
  const baseGrad = ctx.createLinearGradient(0, 0, 0, 256);
  baseGrad.addColorStop(0, '#3a2b22');
  baseGrad.addColorStop(0.32, '#5a4332');
  baseGrad.addColorStop(0.68, '#9b7b56');
  baseGrad.addColorStop(1, '#c8a97e');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Fine silky vertical hair strands & soft blonde balayage highlights
  let seed = 4321;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 240; i++) {
    const x = rand() * 256;
    const isHighlight = rand() > 0.42;
    ctx.strokeStyle = isHighlight
      ? `rgba(232, 206, 164, ${(0.18 + rand() * 0.24).toFixed(2)})`
      : `rgba(46, 33, 25, ${(0.16 + rand() * 0.18).toFixed(2)})`;
    ctx.lineWidth = 1.0 + rand() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, rand() * 48);
    ctx.quadraticCurveTo(x + (rand() - 0.5) * 8, 130, x + (rand() - 0.5) * 6, 256);
    ctx.stroke();
  }

  // Soft silky sheen band across the crown
  const sheenGrad = ctx.createLinearGradient(0, 52, 0, 118);
  sheenGrad.addColorStop(0, 'rgba(255, 240, 215, 0)');
  sheenGrad.addColorStop(0.5, 'rgba(255, 240, 215, 0.22)');
  sheenGrad.addColorStop(1, 'rgba(255, 240, 215, 0)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, 52, 256, 66);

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
 * so layered shoulder-length hair drapes organically around the face and shoulders.
 */
function createHairStrandGeometry(
  points: Array<[number, number, number]>,
  rootRadius: number,
  midRadius: number,
  tipRadius: number,
  flattenZ = 0.48,
  tubularSegments = 14,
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
    const radius =
      t < 0.4
        ? THREE.MathUtils.lerp(rootRadius, midRadius, t / 0.4)
        : THREE.MathUtils.lerp(midRadius, tipRadius, Math.pow((t - 0.4) / 0.6, 1.1));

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
 * Procedural 3D storybook figurine of 梁敏嬋 (Leung Man Sim),
 * faithfully modeled from the top-left person in the user's photo:
 * - Shoulder-length layered chestnut-brown hair with warm honey-blonde highlights
 * - Fair rosy complexion, bright friendly eyes, warm smile & expressive scolding face
 * - White textured eyelet/lace long-sleeve blouse with subtle puff sleeves
 * - Delicate white pearl necklace & crossbody strap with cute flower charm
 * - Soft cream-oatmeal skirt & cozy white flats
 */
export class FounderLeungDoll {
  public readonly root: THREE.Group;
  public readonly visualRoot: THREE.Group;
  public readonly dialogueCloud: DialogueCloud;

  private readonly bodyGroup: THREE.Group;
  private readonly headGroup: THREE.Group;
  private readonly leftBrow: THREE.Mesh;
  private readonly rightBrow: THREE.Mesh;
  private readonly mouthSmile: THREE.Group;
  private readonly mouthBigSmile: THREE.Group;
  private readonly mouthScold: THREE.Mesh;
  private readonly happyEyeGroup: THREE.Group;
  private readonly leftArmPivot: THREE.Group;
  private readonly rightArmPivot: THREE.Group;
  private readonly leftLegPivot: THREE.Group;
  private readonly rightLegPivot: THREE.Group;

  private readonly scoldBurstGroup: THREE.Group;
  private readonly scoldSparks: ScoldSparkParticle[] = [];
  private readonly kissBurstGroup: THREE.Group;
  private readonly kissHearts: ScoldSparkParticle[] = [];
  private champagneFluteGroup: THREE.Group | null = null;
  private champagneFluteLiquidMesh: THREE.Mesh | null = null;
  private champagneFluteVisible = false;
  private champagneFluteFill = 0;

  // Boutique try-on outfit materials & heart-eyes (心心眼) visuals
  private readonly blouseTex: THREE.CanvasTexture;
  private readonly blouseMat: THREE.MeshStandardMaterial;
  private readonly blouseSolidMat: THREE.MeshStandardMaterial;
  private readonly skinMat: THREE.MeshStandardMaterial;
  private readonly faceMat: THREE.MeshStandardMaterial;
  private basketWarmGlow = 0;
  private readonly skirtMat: THREE.MeshStandardMaterial;
  private readonly strapMat: THREE.MeshStandardMaterial;
  private readonly normalEyeMeshes: THREE.Mesh[] = [];
  private readonly heartEyeGroup: THREE.Group;
  private readonly heartEyeMeshes: THREE.Mesh[] = [];
  private readonly floatingHearts: THREE.Mesh[] = [];
  private heartEyesActive = false;
  private currentTryOnOutfitId: string | null = null;
  private tryOnPopTimer = 0;

  private walkPhase = 0;
  private lieAngle = 0;

  constructor() {
    this.root = new THREE.Group();
    this.visualRoot = new THREE.Group();
    // Slightly petite & graceful silhouette compared to 王柏然
    this.visualRoot.scale.setScalar(0.94);
    this.root.add(this.visualRoot);

    const fabricBump = getFabricBumpTexture();
    const blouseTex = createBlouseTexture();
    this.blouseTex = blouseTex;
    const faceTex = createFaceTexture();
    const hairTex = createHighlightedHairTexture();

    const blouseMat = createFabricMaterial({
      map: blouseTex,
      bumpMap: fabricBump,
      bumpScale: 0.008,
      roughness: 0.78,
      metalness: 0.02,
    });
    this.blouseMat = blouseMat;
    const blouseSolidMat = createFabricMaterial({
      color: '#f7f3ee',
      bumpMap: fabricBump,
      bumpScale: 0.007,
      roughness: 0.78,
      metalness: 0.02,
    });
    this.blouseSolidMat = blouseSolidMat;
    const skinMat = new THREE.MeshStandardMaterial({
      color: '#f6ceb7',
      roughness: 0.74,
      metalness: 0.0,
    });
    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      roughness: 0.74,
      metalness: 0.0,
    });
    this.skinMat = skinMat;
    this.faceMat = faceMat;
    const hairRootMat = new THREE.MeshStandardMaterial({
      map: hairTex,
      color: '#e5d9cc',
      roughness: 0.52,
      metalness: 0.06,
    });
    const hairHighlightMat = new THREE.MeshStandardMaterial({
      map: hairTex,
      color: '#fff4e3',
      roughness: 0.48,
      metalness: 0.08,
    });
    const skirtMat = createFabricMaterial({
      color: '#d9cbb9',
      bumpMap: fabricBump,
      bumpScale: 0.009,
      roughness: 0.84,
    });
    this.skirtMat = skirtMat;
    const pearlMat = new THREE.MeshStandardMaterial({
      color: '#fffdf9',
      roughness: 0.22,
      metalness: 0.18,
    });
    const strapMat = new THREE.MeshStandardMaterial({
      color: '#dcd6cf',
      roughness: 0.55,
      metalness: 0.08,
    });
    this.strapMat = strapMat;
    const shoeMat = new THREE.MeshStandardMaterial({
      color: '#f5efe8',
      roughness: 0.68,
    });
    const shoeSoleMat = new THREE.MeshStandardMaterial({
      color: '#c7b5a1',
      roughness: 0.78,
    });

    // --- TORSO (White Eyelet Lace Blouse + Pearl Necklace + Crossbody Flower Strap) ---
    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.set(0, 1.0, 0);
    this.visualRoot.add(this.bodyGroup);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.27, 0.64, 24), blouseMat);
    torso.rotation.y = Math.PI; // align u = 0.5 to +Z
    torso.scale.set(1.04, 1.0, 0.78);
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.bodyGroup.add(torso);

    // Soft rounded lace blouse shoulders
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 12), blouseSolidMat);
    shoulderCap.position.y = 0.27;
    shoulderCap.scale.set(1.06, 0.46, 0.8);
    shoulderCap.castShadow = true;
    this.bodyGroup.add(shoulderCap);

    // Soft A-line beige/oatmeal skirt waist & flared hem
    const skirtMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.268, 0.365, 0.44, 24), skirtMat);
    skirtMesh.position.y = -0.36;
    skirtMesh.scale.set(1.04, 1.0, 0.86);
    skirtMesh.castShadow = true;
    skirtMesh.receiveShadow = true;
    this.bodyGroup.add(skirtMesh);

    // Delicate white pearl necklace curving neatly along the neckline (from the photo!)
    const pearlGeo = new THREE.SphereGeometry(0.017, 10, 8);
    for (let i = -5; i <= 5; i++) {
      const t = i / 5;
      const ang = t * 1.18;
      const pearl = new THREE.Mesh(pearlGeo, pearlMat);
      pearl.position.set(
        Math.sin(ang) * 0.145,
        0.345 - Math.cos(ang) * 0.045,
        Math.cos(ang) * 0.165 + 0.04
      );
      this.bodyGroup.add(pearl);
    }

    // Thin light-ivory crossbody strap across the front with the cute beaded flower charm!
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.21, 0.31, 0.11),
      new THREE.Vector3(0.11, 0.16, 0.218),
      new THREE.Vector3(-0.04, -0.02, 0.228),
      new THREE.Vector3(-0.22, -0.22, 0.18),
    ]);
    const strapMesh = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 14, 0.01, 6, false), strapMat);
    this.bodyGroup.add(strapMesh);

    // Cute 5-petal white beaded flower charm on the crossbody strap (just like the photo!)
    const flowerCharm = new THREE.Group();
    flowerCharm.position.set(0.085, 0.125, 0.225);
    const petalGeo = new THREE.SphereGeometry(0.017, 8, 6);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, pearlMat);
      petal.position.set(Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0);
      petal.scale.set(1.0, 1.0, 0.55);
      flowerCharm.add(petal);
    }
    const flowerCenter = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), strapMat);
    flowerCenter.position.z = 0.006;
    flowerCharm.add(flowerCenter);
    this.bodyGroup.add(flowerCharm);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.16, 14), skinMat);
    neck.position.set(0, 0.4, 0.01);
    neck.castShadow = true;
    this.bodyGroup.add(neck);

    // --- HEAD ---
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.48, 0.01);
    this.bodyGroup.add(this.headGroup);

    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.295, 24, 20), faceMat);
    headSphere.rotation.y = -Math.PI / 2;
    headSphere.position.y = 0.255;
    headSphere.scale.set(0.96, 1.04, 0.95);
    headSphere.castShadow = true;
    headSphere.receiveShadow = true;
    this.headGroup.add(headSphere);

    // Cute ears (partially peeking through shoulder-length hair)
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), skinMat);
      ear.position.set(side * 0.275, 0.23, -0.01);
      ear.scale.set(0.5, 0.95, 0.68);
      this.headGroup.add(ear);
    }

    // Bright friendly eyes with white sparkle catchlights
    const eyeMat = new THREE.MeshStandardMaterial({
      color: '#2b1e19',
      roughness: 0.22,
      metalness: 0.08,
    });
    const sparkleMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), eyeMat);
      eye.position.set(side * 0.105, 0.252, 0.266);
      eye.scale.set(1.05, 0.95, 0.55);
      this.headGroup.add(eye);
      this.normalEyeMeshes.push(eye);

      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), sparkleMat);
      glint.position.set(side * 0.105 - 0.011, 0.264, 0.284);
      this.headGroup.add(glint);
      this.normalEyeMeshes.push(glint);
    }

    // Happy crescent smiling eyes (^ ^) + rosy cheek glow shown when posing for photos!
    this.happyEyeGroup = new THREE.Group();
    this.happyEyeGroup.visible = false;
    const happyEyeArcGeo = new THREE.TorusGeometry(0.036, 0.009, 8, 14, Math.PI * 0.82);
    const happyBlushMat = new THREE.MeshBasicMaterial({
      color: '#ff8da8',
      transparent: true,
      opacity: 0.45,
    });
    const happyBlushGeo = new THREE.CircleGeometry(0.038, 12);
    for (const side of [-1, 1]) {
      const arc = new THREE.Mesh(happyEyeArcGeo, eyeMat);
      arc.position.set(side * 0.105, 0.242, 0.275);
      arc.rotation.z = Math.PI * 0.09;
      this.happyEyeGroup.add(arc);

      const blush = new THREE.Mesh(happyBlushGeo, happyBlushMat);
      blush.position.set(side * 0.155, 0.194, 0.245);
      blush.rotation.y = side * 0.48;
      blush.scale.set(1.25, 0.72, 1);
      this.happyEyeGroup.add(blush);
    }
    this.headGroup.add(this.happyEyeGroup);

    // Sparkling 3D pink Heart-Eyes (心心眼) shown during boutique buy-1-get-1-free frenzy!
    this.heartEyeGroup = new THREE.Group();
    this.heartEyeGroup.visible = false;
    this.headGroup.add(this.heartEyeGroup);

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.028);
    heartShape.bezierCurveTo(-0.044, 0.004, -0.048, 0.046, -0.022, 0.048);
    heartShape.bezierCurveTo(-0.006, 0.049, 0, 0.034, 0, 0.024);
    heartShape.bezierCurveTo(0, 0.034, 0.006, 0.049, 0.022, 0.048);
    heartShape.bezierCurveTo(0.048, 0.046, 0.044, 0.004, 0, -0.028);
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    heartGeo.center();

    const heartEyeMat = new THREE.MeshStandardMaterial({
      color: '#ff3b7f',
      emissive: '#ff4d8d',
      emissiveIntensity: 0.72,
      roughness: 0.2,
    });
    for (const side of [-1, 1]) {
      const hMesh = new THREE.Mesh(heartGeo, heartEyeMat);
      hMesh.position.set(side * 0.106, 0.254, 0.282);
      hMesh.scale.setScalar(1.25);
      this.heartEyeGroup.add(hMesh);
      this.heartEyeMeshes.push(hMesh);
    }
    // Two cute mini floating hearts beside her head while in heart-eyes mode
    const miniHeartMat = new THREE.MeshBasicMaterial({ color: '#ff6ba3' });
    for (const side of [-1, 1]) {
      const mini = new THREE.Mesh(heartGeo, miniHeartMat);
      mini.position.set(side * 0.34, 0.42, 0.14);
      mini.scale.setScalar(0.95);
      this.heartEyeGroup.add(mini);
      this.floatingHearts.push(mini);
    }

    // Small cute nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), skinMat);
    nose.position.set(0, 0.205, 0.285);
    nose.scale.set(1.0, 0.85, 0.78);
    this.headGroup.add(nose);

    // Expressive eyebrows (tilt inward when scolding 王柏然!)
    const browMat = new THREE.MeshStandardMaterial({ color: '#4d372b', roughness: 0.8 });
    this.leftBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.064, 6, 8), browMat);
    this.leftBrow.position.set(0.105, 0.318, 0.262);
    this.leftBrow.rotation.z = Math.PI / 2 - 0.08;
    this.headGroup.add(this.leftBrow);

    this.rightBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.064, 6, 8), browMat);
    this.rightBrow.position.set(-0.105, 0.318, 0.262);
    this.rightBrow.rotation.z = Math.PI / 2 + 0.08;
    this.headGroup.add(this.rightBrow);

    // Warm radiant smile (matching her cheerful smile in the photo!)
    this.mouthSmile = new THREE.Group();
    const lipMat = new THREE.MeshStandardMaterial({ color: '#d9767c', roughness: 0.55 });
    const smileArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.048, 0.012, 8, 16, Math.PI * 0.84),
      lipMat
    );
    smileArc.position.set(0, 0.148, 0.268);
    smileArc.rotation.z = Math.PI + Math.PI * 0.08;
    const teethGlint = new THREE.Mesh(
      new THREE.BoxGeometry(0.052, 0.016, 0.012),
      new THREE.MeshBasicMaterial({ color: '#fffdf8' })
    );
    teethGlint.position.set(0, 0.132, 0.268);
    this.mouthSmile.add(smileArc, teethGlint);
    this.headGroup.add(this.mouthSmile);

    // Big radiant beaming photo smile (開心笑) with bright white teeth!
    this.mouthBigSmile = new THREE.Group();
    const bigSmileInnerMat = new THREE.MeshStandardMaterial({
      color: '#c94b5d',
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    const bigSmileInner = new THREE.Mesh(
      new THREE.CircleGeometry(0.06, 18, Math.PI, Math.PI),
      bigSmileInnerMat
    );
    bigSmileInner.position.set(0, 0.148, 0.271);
    bigSmileInner.scale.set(1.18, 0.94, 1);
    const bigSmileTeeth = new THREE.Mesh(
      new THREE.BoxGeometry(0.108, 0.021, 0.014),
      new THREE.MeshBasicMaterial({ color: '#fffdf8' })
    );
    bigSmileTeeth.position.set(0, 0.14, 0.274);
    const bigSmileRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.01, 8, 18, Math.PI * 0.88),
      lipMat
    );
    bigSmileRim.position.set(0, 0.149, 0.273);
    bigSmileRim.rotation.z = Math.PI + Math.PI * 0.06;
    bigSmileRim.scale.set(1.18, 0.94, 1);
    this.mouthBigSmile.add(bigSmileInner, bigSmileTeeth, bigSmileRim);
    this.mouthBigSmile.visible = false;
    this.headGroup.add(this.mouthBigSmile);

    // Expressive scolding/shouting mouth (animated open-close when scolding 王柏然!)
    const scoldMouthMat = new THREE.MeshStandardMaterial({ color: '#a83c48', roughness: 0.65 });
    this.mouthScold = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), scoldMouthMat);
    this.mouthScold.position.set(0, 0.136, 0.268);
    this.mouthScold.scale.set(1.15, 0.95, 0.42);
    this.mouthScold.visible = false;
    this.headGroup.add(this.mouthScold);

    // --- SHOULDER-LENGTH HIGHLIGHTED BROWN-BLONDE HAIR (from the photo!) ---
    const hairGroup = new THREE.Group();
    hairGroup.position.set(0, 0.255, 0);
    this.headGroup.add(hairGroup);

    // 1. Smooth contoured crown dome tilted back cleanly for an open forehead (no bangs!)
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.312, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.54),
      hairRootMat
    );
    hairCap.position.set(0, 0.022, -0.042);
    hairCap.rotation.x = -0.36;
    hairCap.scale.set(0.99, 1.06, 1.01);
    hairCap.castShadow = true;
    hairGroup.add(hairCap);

    // 2. Soft middle-parted crown fullness tucked behind the open forehead hairline
    const crownLeft = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), hairRootMat);
    crownLeft.position.set(0.105, 0.178, -0.025);
    crownLeft.scale.set(1.02, 0.72, 1.02);
    crownLeft.castShadow = true;
    hairGroup.add(crownLeft);

    const crownRight = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), hairRootMat);
    crownRight.position.set(-0.105, 0.178, -0.025);
    crownRight.scale.set(1.02, 0.72, 1.02);
    crownRight.castShadow = true;
    hairGroup.add(crownRight);

    // 3. Flowing shoulder-length back hair curtain (draping cleanly past the nape to upper back!)
    const backCurtain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.275, 0.34, 0.52, 20, 1, false, Math.PI * 0.55, Math.PI * 0.9),
      hairHighlightMat
    );
    backCurtain.position.set(0, -0.18, -0.055);
    backCurtain.scale.set(1.04, 1.0, 0.82);
    backCurtain.castShadow = true;
    hairGroup.add(backCurtain);

    const backFullness = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 14), hairRootMat);
    backFullness.position.set(0, -0.04, -0.08);
    backFullness.scale.set(1.02, 1.08, 0.82);
    backFullness.castShadow = true;
    hairGroup.add(backFullness);

    // 4. Layered side-parted & shoulder-draping highlighted hair locks (no forehead bangs!)
    const strandSpecs: Array<{
      pts: Array<[number, number, number]>;
      r0: number;
      r1: number;
      r2: number;
      flat?: number;
      highlight?: boolean;
    }> = [
      // Left side-swept lock starting cleanly behind the temple, framing cheek down to collarbone
      {
        pts: [
          [0.085, 0.305, 0.04],
          [0.215, 0.215, 0.135],
          [0.272, 0.06, 0.14],
          [0.28, -0.12, 0.12],
          [0.245, -0.32, 0.11],
        ],
        r0: 0.052,
        r1: 0.056,
        r2: 0.022,
        flat: 0.44,
        highlight: true,
      },
      // Right side-swept lock starting cleanly behind the temple, framing cheek down to collarbone
      {
        pts: [
          [-0.085, 0.305, 0.04],
          [-0.215, 0.215, 0.135],
          [-0.272, 0.06, 0.14],
          [-0.28, -0.12, 0.12],
          [-0.245, -0.32, 0.11],
        ],
        r0: 0.052,
        r1: 0.056,
        r2: 0.022,
        flat: 0.44,
        highlight: true,
      },
      // Outer left & right shoulder-length layered curtains
      {
        pts: [
          [0.14, 0.27, 0.02],
          [0.285, 0.12, 0.03],
          [0.315, -0.1, 0.02],
          [0.295, -0.34, 0.04],
          [0.25, -0.44, 0.07],
        ],
        r0: 0.062,
        r1: 0.068,
        r2: 0.028,
        flat: 0.46,
        highlight: true,
      },
      {
        pts: [
          [-0.14, 0.27, 0.02],
          [-0.285, 0.12, 0.03],
          [-0.315, -0.1, 0.02],
          [-0.295, -0.34, 0.04],
          [-0.25, -0.44, 0.07],
        ],
        r0: 0.062,
        r1: 0.068,
        r2: 0.028,
        flat: 0.46,
        highlight: true,
      },
      // Back-side layered locks draping smoothly over shoulders
      {
        pts: [
          [0.16, 0.22, -0.12],
          [0.26, 0.04, -0.14],
          [0.28, -0.2, -0.12],
          [0.25, -0.42, -0.07],
        ],
        r0: 0.068,
        r1: 0.074,
        r2: 0.03,
        flat: 0.5,
      },
      {
        pts: [
          [-0.16, 0.22, -0.12],
          [-0.26, 0.04, -0.14],
          [-0.28, -0.2, -0.12],
          [-0.25, -0.42, -0.07],
        ],
        r0: 0.068,
        r1: 0.074,
        r2: 0.03,
        flat: 0.5,
      },
      // Center-back highlighted feathered ends
      {
        pts: [
          [0.06, 0.18, -0.22],
          [0.08, -0.04, -0.26],
          [0.09, -0.28, -0.24],
          [0.07, -0.44, -0.19],
        ],
        r0: 0.072,
        r1: 0.076,
        r2: 0.032,
        flat: 0.46,
        highlight: true,
      },
      {
        pts: [
          [-0.06, 0.18, -0.22],
          [-0.08, -0.04, -0.26],
          [-0.09, -0.28, -0.24],
          [-0.07, -0.44, -0.19],
        ],
        r0: 0.072,
        r1: 0.076,
        r2: 0.032,
        flat: 0.46,
        highlight: true,
      },
    ];

    for (const s of strandSpecs) {
      const strandGeo = createHairStrandGeometry(s.pts, s.r0, s.r1, s.r2, s.flat ?? 0.46);
      const strandMesh = new THREE.Mesh(strandGeo, s.highlight ? hairHighlightMat : hairRootMat);
      strandMesh.castShadow = true;
      hairGroup.add(strandMesh);
    }

    // --- ARMS (White lace long puff sleeves + gathered cuff + hands) ---
    const buildArm = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.3, 0.22, 0);

      // Subtle puff shoulder volume matching the blouse in the photo
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), blouseSolidMat);
      puff.position.y = -0.05;
      puff.scale.set(1.05, 1.12, 1.02);
      puff.castShadow = true;
      pivot.add(puff);

      const sleeve = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.084, 0.34, 8, 12),
        blouseSolidMat
      );
      sleeve.position.y = -0.22;
      sleeve.castShadow = true;
      pivot.add(sleeve);

      const cuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.02, 8, 14),
        blouseSolidMat
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.41;
      pivot.add(cuff);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 10), skinMat);
      hand.position.y = -0.47;
      hand.castShadow = true;
      pivot.add(hand);

      return pivot;
    };
    this.leftArmPivot = buildArm(1);
    this.rightArmPivot = buildArm(-1);
    this.bodyGroup.add(this.leftArmPivot, this.rightArmPivot);

    // --- LEGS (Slender legs + cozy cream-white shoes) ---
    const buildLeg = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.125, -0.36, 0);

      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.076, 0.36, 8, 12), skinMat);
      leg.position.y = -0.25;
      leg.castShadow = true;
      pivot.add(leg);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.095, 0.235), shoeMat);
      shoe.position.set(0, -0.53, 0.04);
      shoe.castShadow = true;
      pivot.add(shoe);

      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.03, 0.248), shoeSoleMat);
      sole.position.set(0, -0.575, 0.04);
      pivot.add(sole);

      return pivot;
    };
    this.leftLegPivot = buildLeg(1);
    this.rightLegPivot = buildLeg(-1);
    this.bodyGroup.add(this.leftLegPivot, this.rightLegPivot);

    // --- COMIC SCOLDING SPARK BURST PARTICLES ---
    this.scoldBurstGroup = new THREE.Group();
    this.scoldBurstGroup.visible = false;
    this.root.add(this.scoldBurstGroup);

    const sparkGeo = new THREE.OctahedronGeometry(0.072, 0);
    const sparkColors = ['#ff5d73', '#ff9e44', '#ffd166', '#ff7aa2'];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: sparkColors[i % sparkColors.length],
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(sparkGeo, mat);
      this.scoldBurstGroup.add(mesh);
      this.scoldSparks.push({
        mesh,
        mat,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.55,
      });
    }

    // --- SWEET KISS FLOATING 3D HEART BURST PARTICLES ---
    this.kissBurstGroup = new THREE.Group();
    this.kissBurstGroup.visible = false;
    this.root.add(this.kissBurstGroup);

    const kissColors = ['#ff3b7f', '#ff6ba3', '#ff8fb8', '#ff2a5f'];
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: kissColors[i % kissColors.length],
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(heartGeo, mat);
      mesh.scale.setScalar(0.001);
      this.kissBurstGroup.add(mesh);
      this.kissHearts.push({
        mesh,
        mat,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1.1,
      });
    }

    // --- FLOATING DIALOGUE CLOUD ---
    this.dialogueCloud = new DialogueCloud('founderLeung', '#f28fa8', 1.08, 11);
    this.dialogueCloud.sprite.position.set(0, 2.75, 0);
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

  /** Shows or hides a slender crystal champagne flute held in her right hand (lazily built). */
  public setChampagneFluteVisible(visible: boolean, fill = 0): void {
    this.champagneFluteVisible = visible;
    if (!visible) {
      if (this.champagneFluteGroup) this.champagneFluteGroup.visible = false;
      return;
    }
    if (!this.champagneFluteGroup) {
      const flute = new THREE.Group();
      flute.position.set(0.01, -0.49, 0.11);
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

  /** Updates the golden champagne fill level (0..1) inside her flute. */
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

  /** Returns the world-space center of her champagne flute rim (false if hidden). */
  public getChampagneFluteRimWorldPosition(out: THREE.Vector3): boolean {
    if (!this.champagneFluteGroup || !this.champagneFluteGroup.visible) return false;
    this.champagneFluteGroup.updateWorldMatrix(true, false);
    out.set(0, 0.222, 0).applyMatrix4(this.champagneFluteGroup.matrixWorld);
    return true;
  }

  /** Visually tries on a real boutique outfit (or reverts to her signature white eyelet blouse when null). */
  public setTryOnOutfit(outfitId: string | null): void {
    if (this.currentTryOnOutfitId === outfitId) return;
    this.currentTryOnOutfitId = outfitId;
    if (!outfitId) {
      this.blouseMat.map = this.blouseTex;
      this.blouseMat.color.set('#ffffff');
      this.blouseMat.needsUpdate = true;
      this.blouseSolidMat.color.set('#f7f3ee');
      this.skirtMat.color.set('#d9cbb9');
      this.strapMat.color.set('#dcd6cf');
      return;
    }
    const spec = ITEMS[outfitId]?.outfitSpec;
    if (!spec) return;
    this.blouseMat.map = null;
    this.blouseMat.color.set(spec.shirtColor);
    this.blouseMat.needsUpdate = true;
    this.blouseSolidMat.color.set(spec.shirtAccentColor ?? spec.shirtColor);
    this.skirtMat.color.set(spec.shortsColor ?? spec.shirtAccentColor ?? spec.shirtColor);
    this.strapMat.color.set(spec.bowColor ?? '#f7e6c4');
    this.tryOnPopTimer = 0.42;
  }

  public getTryOnOutfitId(): string | null {
    return this.currentTryOnOutfitId;
  }

  /** Toggles sparkling pink 3D heart-eyes (心心眼) when she hears a buy-1-get-1-free discount! */
  public setHeartEyes(active: boolean): void {
    if (this.heartEyesActive === active) return;
    this.heartEyesActive = active;
    this.heartEyeGroup.visible = active;
    for (const m of this.normalEyeMeshes) {
      m.visible = !active;
    }
  }

  /** Triggers a cute comic puff of scolding sparks above her head whenever she scolds 王柏然! */
  public triggerScoldBurst(): void {
    this.scoldBurstGroup.visible = true;
    for (let i = 0; i < this.scoldSparks.length; i++) {
      const s = this.scoldSparks[i];
      const ang = (i / this.scoldSparks.length) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.2 + Math.random() * 1.4;
      s.mesh.position.set(0, 1.95 + (Math.random() - 0.5) * 0.16, 0.12);
      s.vel.set(Math.cos(ang) * spd, 1.3 + Math.random() * 1.4, Math.sin(ang) * spd);
      s.life = 0.001;
      s.maxLife = 0.42 + Math.random() * 0.22;
      s.mat.opacity = 1;
    }
  }

  /** Triggers a shower of sweet floating 3D pink/red hearts when 梁敏嬋 kisses 王柏然! */
  public triggerKissHeartBurst(): void {
    this.kissBurstGroup.visible = true;
    for (let i = 0; i < this.kissHearts.length; i++) {
      const h = this.kissHearts[i];
      const ang = (i / this.kissHearts.length) * Math.PI * 2 + Math.random() * 0.35;
      const spread = 0.35 + Math.random() * 0.45;
      h.mesh.position.set(
        (Math.random() - 0.5) * 0.22,
        1.78 + (Math.random() - 0.5) * 0.18,
        0.34 + Math.random() * 0.12
      );
      h.vel.set(Math.cos(ang) * spread, 0.85 + Math.random() * 0.75, Math.sin(ang) * spread + 0.12);
      h.life = 0.001;
      h.maxLife = 0.95 + Math.random() * 0.45;
      h.mat.opacity = 1;
    }
  }

  public update(opts: FounderLeungUpdateOptions): void {
    const { dt, elapsed, pose, moveSpeed = 0, actionProgress = 0 } = opts;

    // Pulse sparkling pink 3D heart-eyes & floating mini-hearts when in discount frenzy!
    if (this.heartEyesActive) {
      const pulse = 1.2 + Math.sin(elapsed * 13.5) * 0.22;
      for (const h of this.heartEyeMeshes) {
        h.scale.setScalar(pulse);
      }
      for (let i = 0; i < this.floatingHearts.length; i++) {
        const fh = this.floatingHearts[i];
        const side = i === 0 ? -1 : 1;
        fh.position.y = 0.42 + Math.sin(elapsed * 6.5 + i * Math.PI) * 0.08;
        fh.position.x = side * (0.34 + Math.cos(elapsed * 4.5 + i) * 0.03);
        fh.rotation.y = Math.sin(elapsed * 5.0 + i) * 0.5;
        fh.scale.setScalar(0.85 + Math.sin(elapsed * 9.0 + i) * 0.18);
      }
    }

    // Playful pop-bounce whenever she swaps into a new boutique outfit!
    if (this.tryOnPopTimer > 0) {
      this.tryOnPopTimer = Math.max(0, this.tryOnPopTimer - dt);
      const p = 1 - this.tryOnPopTimer / 0.42;
      const bounce = 1 + Math.sin(p * Math.PI) * 0.09;
      this.visualRoot.scale.set(0.94 * bounce, 0.94 * (2 - bounce * 0.96), 0.94 * bounce);
    } else {
      this.visualRoot.scale.setScalar(0.94);
    }

    // Update comic scolding sparks
    if (this.scoldBurstGroup.visible) {
      let anyAlive = false;
      for (const s of this.scoldSparks) {
        if (s.life <= 0) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.life = 0;
          s.mat.opacity = 0;
          s.mesh.scale.setScalar(0.001);
          continue;
        }
        anyAlive = true;
        s.vel.y -= 5.2 * dt;
        s.mesh.position.addScaledVector(s.vel, dt);
        s.mesh.rotation.x += dt * 10;
        s.mesh.rotation.y += dt * 8;
        const p = s.life / s.maxLife;
        s.mat.opacity = 1 - p;
        s.mesh.scale.setScalar(0.55 + Math.sin(p * Math.PI) * 0.85);
      }
      if (!anyAlive) {
        this.scoldBurstGroup.visible = false;
      }
    }

    // Update sweet kiss floating hearts
    if (this.kissBurstGroup.visible) {
      let anyAlive = false;
      for (const h of this.kissHearts) {
        if (h.life <= 0) continue;
        h.life += dt;
        if (h.life >= h.maxLife) {
          h.life = 0;
          h.mat.opacity = 0;
          h.mesh.scale.setScalar(0.001);
          continue;
        }
        anyAlive = true;
        h.vel.y -= 0.45 * dt;
        h.mesh.position.addScaledVector(h.vel, dt);
        h.mesh.rotation.y += dt * 3.4;
        const p = h.life / h.maxLife;
        h.mat.opacity = p < 0.18 ? p / 0.18 : 1 - (p - 0.18) / 0.82;
        h.mesh.scale.setScalar(1.3 + Math.sin(p * Math.PI) * 1.35);
      }
      if (!anyAlive) {
        this.kissBurstGroup.visible = false;
      }
    }

    const isScolding = pose === 'scold' || pose === 'rideScold' || pose === 'kick';
    const isPhotoSmile =
      pose === 'photoSmile' ||
      pose === 'clap' ||
      pose === 'champagneWatch' ||
      pose === 'champagneReceive' ||
      pose === 'champagneToast' ||
      pose === 'champagneSip';
    this.mouthSmile.visible = !isScolding && !isPhotoSmile;
    this.mouthScold.visible = isScolding;
    this.mouthBigSmile.visible = isPhotoSmile;

    const showHappyEyes = isPhotoSmile && !this.heartEyesActive;
    this.happyEyeGroup.visible = showHappyEyes;
    for (const m of this.normalEyeMeshes) {
      m.visible = !this.heartEyesActive && !showHappyEyes;
    }

    // Expressive eyebrow angle: soft friendly arch vs furrowed scolding brows!
    const targetLeftBrowZ = isScolding
      ? Math.PI / 2 + 0.26
      : isPhotoSmile
        ? Math.PI / 2 - 0.16
        : Math.PI / 2 - 0.08;
    const targetRightBrowZ = isScolding
      ? Math.PI / 2 - 0.26
      : isPhotoSmile
        ? Math.PI / 2 + 0.16
        : Math.PI / 2 + 0.08;
    const browK = 1 - Math.exp(-14 * dt);
    this.leftBrow.rotation.z = THREE.MathUtils.lerp(this.leftBrow.rotation.z, targetLeftBrowZ, browK);
    this.rightBrow.rotation.z = THREE.MathUtils.lerp(
      this.rightBrow.rotation.z,
      targetRightBrowZ,
      browK
    );

    if (isScolding) {
      const chatter = 0.65 + Math.abs(Math.sin(elapsed * 16.5)) * 0.72;
      this.mouthScold.scale.set(1.12, chatter, 0.42);
    }

    const isLying = pose === 'lieAurora';
    const targetLie = isLying ? -Math.PI / 2 : 0;
    this.lieAngle = THREE.MathUtils.lerp(this.lieAngle, targetLie, 1 - Math.exp(-12 * dt));
    this.visualRoot.rotation.x = this.lieAngle;
    this.dialogueCloud.setVerticalOffset(isLying ? -1.25 : 0);

    let bodyY = 1.0;
    let bodyRotX = 0;
    let bodyRotY = 0;
    let bodyRotZ = 0;
    let headRotX = 0;
    let headRotY = 0;
    let headRotZ = 0;
    let leftArmX = 0;
    let leftArmY = 0;
    let leftArmZ = 0.14;
    let rightArmX = 0;
    let rightArmY = 0;
    let rightArmZ = -0.14;
    let leftLegX = 0;
    let rightLegX = 0;
    let leftLegZ = 0;
    let rightLegZ = 0;

    if (pose === 'kick') {
      // Dramatic one-legged high kick launching 訓覺兔 far up into the sky!
      const p = THREE.MathUtils.clamp(actionProgress, 0, 1);
      if (p < 0.28) {
        // Wind-up: coil torso and draw right leg back
        const u = p / 0.28;
        const ease = Math.sin(u * Math.PI * 0.5);
        bodyY = 1.0 - ease * 0.05;
        bodyRotX = 0.1 * ease;
        bodyRotY = -0.26 * ease;
        bodyRotZ = -0.06 * ease;
        headRotX = 0.05;
        headRotY = 0.22 * ease;
        leftArmX = -0.65 * ease;
        leftArmZ = 0.32 + 0.35 * ease;
        rightArmX = -0.85 * ease;
        rightArmZ = -0.28 - 0.35 * ease;
        leftLegX = -0.1 * ease;
        rightLegX = 0.78 * ease;
      } else if (p < 0.62) {
        // Explosive snap kick straight up and forward!
        const u = (p - 0.28) / 0.34;
        const snap = Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5);
        bodyY = 1.0 + snap * 0.06;
        bodyRotX = -0.24 * snap;
        bodyRotY = 0.28 * snap;
        bodyRotZ = 0.08 * snap;
        headRotX = 0.12 * snap;
        headRotY = -0.18 * snap;
        leftArmX = -1.1 * snap;
        leftArmZ = 0.72 * snap;
        rightArmX = 0.62 * snap;
        rightArmZ = -0.68 * snap;
        leftLegX = 0.12 * snap;
        rightLegX = -1.88 * snap;
        rightLegZ = -0.08 * snap;
      } else {
        // Follow-through: lower leg back down with hands on hips!
        const u = (p - 0.62) / 0.38;
        const settle = 1 - u;
        bodyY = 1.0 + settle * 0.04;
        bodyRotX = -0.2 * settle + 0.06 * u;
        bodyRotY = 0.22 * settle;
        bodyRotZ = 0.06 * settle;
        headRotX = 0.05;
        leftArmX = -0.22 * u - 0.9 * settle;
        leftArmZ = 0.64;
        rightArmX = -0.22 * u + 0.5 * settle;
        rightArmZ = -0.64;
        leftLegX = 0.08 * settle;
        rightLegX = -1.65 * settle * settle;
      }
    } else if (pose === 'boardHop') {
      // Adorable excited bunny-like hop over the wicker basket rim into the hot air balloon!
      const p = THREE.MathUtils.clamp(actionProgress, 0, 1);
      if (p < 0.2) {
        const u = p / 0.2;
        const dip = Math.sin(u * Math.PI);
        bodyY = 1.0 - dip * 0.14;
        bodyRotX = dip * 0.2;
        bodyRotZ = Math.sin(u * Math.PI * 2) * 0.1;
        headRotZ = Math.sin(u * Math.PI * 2) * 0.12;
        leftArmX = -0.35 + dip * 0.6;
        rightArmX = -0.35 + dip * 0.6;
        leftArmZ = 0.28 + dip * 0.22;
        rightArmZ = -0.28 - dip * 0.22;
        leftLegX = -dip * 0.3;
        rightLegX = -dip * 0.3;
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        const arc = Math.sin(u * Math.PI);
        const flutter = Math.sin(u * Math.PI * 3.5);
        bodyY = 1.0 + arc * 0.08;
        bodyRotX = 0.16 * arc;
        bodyRotZ = Math.sin(u * Math.PI * 2) * 0.14;
        headRotX = -0.15 * arc;
        headRotZ = Math.sin(u * Math.PI * 2) * 0.15;
        // Both arms lifted joyfully like a happy fairytale leap!
        leftArmX = -2.42 * arc - 0.4 * (1 - arc);
        rightArmX = -2.42 * arc - 0.4 * (1 - arc);
        leftArmZ = 0.42 + arc * 0.28 + flutter * 0.1;
        rightArmZ = -0.42 - arc * 0.28 - flutter * 0.1;
        // Cute tucked legs fluttering happily mid-air!
        leftLegX = -0.58 * arc + flutter * 0.22;
        rightLegX = -0.58 * arc - flutter * 0.22;
        leftLegZ = 0.14 * arc;
        rightLegZ = -0.14 * arc;
      } else {
        const u = (p - 0.8) / 0.2;
        const bounce = Math.sin(u * Math.PI);
        bodyY = 1.0 - bounce * 0.11;
        bodyRotX = bounce * 0.08;
        headRotZ = Math.sin(u * Math.PI * 2) * 0.12;
        leftArmX = -0.65 * (1 - u) - 0.35 * u;
        rightArmX = -2.25;
        leftArmZ = 0.28;
        rightArmZ = -0.28 + Math.sin(elapsed * 12) * 0.22;
        leftLegX = -0.2 * bounce;
        rightLegX = -0.2 * bounce;
      }
    } else if (pose === 'walk' || pose === 'holdHandWalk') {
      const rate = Math.max(5.2, moveSpeed * 3.15);
      this.walkPhase += dt * rate;
      const swing = Math.sin(this.walkPhase);
      bodyY = 1.0 + Math.abs(swing) * 0.048;
      bodyRotZ = swing * 0.036;
      bodyRotX = 0.035;
      leftLegX = swing * 0.52;
      rightLegX = -swing * 0.52;
      if (pose === 'holdHandWalk') {
        // Walking side-by-side holding 王柏然's hand with her right arm (she walks on the left side)
        leftArmX = -swing * 0.36;
        leftArmZ = 0.18;
        rightArmX = -0.34 + swing * 0.12;
        rightArmZ = -0.32;
        headRotY = -0.18 + Math.sin(elapsed * 1.4) * 0.14;
        headRotZ = -0.05;
      } else {
        leftArmX = -swing * 0.42;
        rightArmX = swing * 0.42;
        headRotY = Math.sin(elapsed * 1.35) * 0.22;
      }
    } else if (pose === 'waitLookUp') {
      // Looking up eagerly at the sky/balloons while waiting at the balloon field!
      bodyY = 1.0 + Math.sin(elapsed * 2.6) * 0.016;
      headRotX = -0.32 + Math.sin(elapsed * 1.4) * 0.06;
      headRotY = Math.sin(elapsed * 0.95) * 0.42;
      headRotZ = Math.sin(elapsed * 1.6) * 0.06;
      // Left hand on hip, right hand shielding brow or gently swaying
      leftArmX = -0.18;
      leftArmZ = 0.52;
      rightArmX = -0.35 + Math.sin(elapsed * 2.2) * 0.12;
      rightArmZ = -0.22;
    } else if (pose === 'scold' || pose === 'rideScold') {
      // Lively scolding animation: leaning slightly forward, left hand on hip, right finger wagging!
      const jab = Math.sin(elapsed * 13.5);
      const bob = Math.abs(Math.sin(elapsed * 6.8));
      bodyY = 1.0 + bob * 0.032;
      bodyRotX = 0.11;
      bodyRotZ = Math.sin(elapsed * 5.2) * 0.055;
      headRotX = 0.06;
      headRotY = Math.sin(elapsed * 8.0) * 0.16;
      headRotZ = Math.sin(elapsed * 6.5) * 0.11;
      // Left hand planted firmly on hip
      leftArmX = -0.22;
      leftArmZ = 0.64;
      // Right arm raised forward wagging emphatically at 王柏然!
      rightArmX = -1.48 + jab * 0.24;
      rightArmZ = -0.26 + Math.cos(elapsed * 13.5) * 0.14;
    } else if (pose === 'kiss') {
      // Sweet tiptoe lean-in to kiss 王柏然 on the cheek!
      const sway = Math.sin(elapsed * 4.2);
      bodyY = 1.07 + Math.abs(sway) * 0.025;
      bodyRotX = 0.24;
      bodyRotZ = sway * 0.04;
      headRotX = -0.14;
      headRotZ = 0.12 + sway * 0.04;
      // Both hands gently reaching forward toward his shoulders/cheeks
      leftArmX = -1.25;
      leftArmZ = 0.22;
      rightArmX = -1.25;
      rightArmZ = -0.22;
      // Cute one-foot tiptoe pop behind her!
      leftLegX = 0.08;
      rightLegX = 0.48;
    } else if (pose === 'photoSmile') {
      // Big beaming happy laugh & cute camera pose when someone takes a photo of the couple!
      const laughBob = Math.abs(Math.sin(elapsed * 4.8));
      bodyY = 1.0 + laughBob * 0.026;
      bodyRotZ = Math.sin(elapsed * 2.6) * 0.025;
      headRotX = -0.04;
      headRotY = 0;
      headRotZ = 0.09 + Math.sin(elapsed * 2.8) * 0.03;
      leftArmX = -0.36;
      leftArmZ = 0.22;
      rightArmX = -2.28;
      rightArmZ = -0.32 + Math.sin(elapsed * 7.2) * 0.18;
    } else if (pose === 'champagneWatch') {
      // Excitedly clapping & bouncing as the player shakes and pops the champagne!
      const clap = Math.sin(elapsed * 12.0);
      const cheer = Math.abs(Math.sin(elapsed * 6.2));
      bodyY = 1.0 + cheer * 0.036;
      bodyRotZ = Math.sin(elapsed * 4.2) * 0.03;
      headRotX = -0.06;
      headRotZ = 0.06 + Math.sin(elapsed * 3.5) * 0.04;
      leftArmX = -1.28;
      leftArmZ = -0.26 + Math.abs(clap) * 0.24;
      rightArmX = -1.28;
      rightArmZ = 0.26 - Math.abs(clap) * 0.24;
    } else if (pose === 'champagneReceive') {
      // Holding her crystal champagne flute steadily forward to receive a pour!
      bodyY = 1.0 + Math.sin(elapsed * 2.8) * 0.014;
      bodyRotX = 0.04;
      headRotX = 0.04;
      headRotZ = 0.06;
      rightArmX = -1.32;
      rightArmZ = -0.14;
      leftArmX = -0.28;
      leftArmZ = 0.28;
    } else if (pose === 'champagneToast') {
      // Raising her filled champagne flute gracefully forward & up to clink ("乾杯!")!
      const cheerBob = Math.sin(elapsed * 6.2) * 0.025;
      bodyY = 1.0 + Math.abs(cheerBob) * 0.85;
      bodyRotX = -0.03;
      headRotX = -0.05;
      headRotZ = 0.08;
      rightArmX = -1.82 + cheerBob * 1.4;
      rightArmZ = -0.12;
      leftArmX = -0.36;
      leftArmZ = 0.34;
    } else if (pose === 'champagneSip') {
      // Delightful sip from her champagne flute!
      bodyY = 1.0 + Math.sin(elapsed * 2.6) * 0.012;
      headRotX = -0.13;
      headRotZ = 0.06;
      rightArmX = -1.96;
      rightArmZ = 0.26;
      leftArmX = -0.3;
      leftArmZ = 0.26;
    } else if (pose === 'rideHappy') {
      // Enjoying the hot air balloon sky view, gently waving and looking around!
      bodyY = 1.0 + Math.sin(elapsed * 2.8) * 0.02;
      headRotX = -0.06 + Math.sin(elapsed * 1.1) * 0.08;
      headRotY = Math.sin(elapsed * 0.85) * 0.44;
      headRotZ = Math.sin(elapsed * 1.7) * 0.06;
      leftArmX = -0.42;
      leftArmZ = 0.24;
      rightArmX = -2.15;
      rightArmZ = -0.28 + Math.sin(elapsed * 6.5) * 0.22;
    } else if (pose === 'lieAurora') {
      // Lying cozily on her back in the Aurora Glass Igloo watching/releasing the Northern Lights!
      bodyY = 1.0 + Math.sin(elapsed * 1.9) * 0.012;
      headRotX = 0.08 + Math.sin(elapsed * 1.1) * 0.05;
      headRotY = Math.sin(elapsed * 0.85) * 0.24;
      headRotZ = Math.sin(elapsed * 1.3) * 0.05;
      // Right arm gently reaching up/pointing toward the glowing aurora overhead; left arm cozy at side
      rightArmX = -1.42 + Math.sin(elapsed * 1.7) * 0.14;
      rightArmZ = -0.18 + Math.cos(elapsed * 1.4) * 0.1;
      leftArmX = -0.35 + Math.sin(elapsed * 1.5) * 0.06;
      leftArmZ = 0.24;
      leftLegX = -0.1 + Math.sin(elapsed * 1.4) * 0.04;
      rightLegX = 0.05;
    } else if (pose === 'boatSit') {
      // Seated gracefully in the Big Lake rowboat admiring the starry water!
      bodyY = 0.74 + Math.sin(elapsed * 2.2) * 0.015;
      bodyRotX = 0.04;
      headRotX = -0.05 + Math.sin(elapsed * 1.0) * 0.06;
      headRotY = Math.sin(elapsed * 0.9) * 0.42;
      headRotZ = Math.sin(elapsed * 1.5) * 0.05;
      leftLegX = -1.42;
      rightLegX = -1.42;
      leftArmX = -0.52;
      leftArmZ = 0.26;
      rightArmX = -0.68 + Math.sin(elapsed * 2.4) * 0.14;
      rightArmZ = -0.24;
    } else if (pose === 'clap') {
      // Enthusiastically clapping both hands together in front of her chest while cheering & laughing!
      const clapWave = Math.abs(Math.sin(elapsed * 9.5)); // 0 = hands meet (clap!), 1 = hands apart
      const clapImpact = Math.pow(1 - clapWave, 2);
      bodyY = 1.0 + clapImpact * 0.065;
      bodyRotX = 0.05 + clapImpact * 0.04;
      headRotX = -0.06 + Math.sin(elapsed * 9.5) * 0.06;
      headRotZ = Math.sin(elapsed * 4.75) * 0.11;
      leftArmX = -1.32 - clapImpact * 0.1;
      rightArmX = -1.32 - clapImpact * 0.1;
      // Swing both forward-raised arms inward to meet at center on each clap!
      leftArmY = THREE.MathUtils.lerp(-0.48, 0.06, clapWave);
      rightArmY = THREE.MathUtils.lerp(0.48, -0.06, clapWave);
      leftArmZ = THREE.MathUtils.lerp(-0.18, 0.22, clapWave);
      rightArmZ = THREE.MathUtils.lerp(0.18, -0.22, clapWave);
    } else {
      // Relaxed idle near the balloon field
      bodyY = 1.0 + Math.sin(elapsed * 2.3) * 0.015;
      headRotY = Math.sin(elapsed * 1.1) * 0.24;
      headRotX = -0.08 + Math.sin(elapsed * 0.7) * 0.05;
    }

    const k =
      pose === 'boardHop' || pose === 'kick' || pose === 'clap'
        ? 1 - Math.exp(-24 * dt)
        : 1 - Math.exp(-13 * dt);
    this.bodyGroup.position.y = THREE.MathUtils.lerp(this.bodyGroup.position.y, bodyY, k);
    this.bodyGroup.rotation.x = THREE.MathUtils.lerp(this.bodyGroup.rotation.x, bodyRotX, k);
    this.bodyGroup.rotation.y = THREE.MathUtils.lerp(this.bodyGroup.rotation.y, bodyRotY, k);
    this.bodyGroup.rotation.z = THREE.MathUtils.lerp(this.bodyGroup.rotation.z, bodyRotZ, k);
    this.headGroup.rotation.x = THREE.MathUtils.lerp(this.headGroup.rotation.x, headRotX, k);
    this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, headRotY, k);
    this.headGroup.rotation.z = THREE.MathUtils.lerp(this.headGroup.rotation.z, headRotZ, k);
    this.leftArmPivot.rotation.x = THREE.MathUtils.lerp(this.leftArmPivot.rotation.x, leftArmX, k);
    this.leftArmPivot.rotation.y = THREE.MathUtils.lerp(this.leftArmPivot.rotation.y, leftArmY, k);
    this.leftArmPivot.rotation.z = THREE.MathUtils.lerp(this.leftArmPivot.rotation.z, leftArmZ, k);
    this.rightArmPivot.rotation.x = THREE.MathUtils.lerp(this.rightArmPivot.rotation.x, rightArmX, k);
    this.rightArmPivot.rotation.y = THREE.MathUtils.lerp(this.rightArmPivot.rotation.y, rightArmY, k);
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
