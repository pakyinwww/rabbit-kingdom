import * as THREE from 'three';
import { createFabricMaterial } from '../config/performance';
import { getFabricBumpTexture } from '../textures/proceduralTextures';
import { DialogueCloud } from './DialogueCloud';

export type FounderWangPose =
  | 'idle'
  | 'walk'
  | 'surrounded'
  | 'kicked'
  | 'wave'
  | 'leave'
  | 'bedPhone'
  | 'treadmillWalk'
  | 'sofaTv';

export interface FounderWangUpdateOptions {
  dt: number;
  elapsed: number;
  pose: FounderWangPose;
  moveSpeed?: number;
}

interface KickStarParticle {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

/**
 * Generates the teal windbreaker jacket front texture with subtle zipper seam,
 * pocket details, and the dark left-chest mountain-dome outdoor logo.
 */
function createJacketTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base muted teal / steel-blue technical windbreaker fabric
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#5395ad');
  grad.addColorStop(0.5, '#4b8ca4');
  grad.addColorStop(1, '#417e96');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven ripstop grid sheen
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Note: On CylinderGeometry/CapsuleGeometry UV, u = 0.5 faces +Z (front center),
  // u > 0.5 moves toward +X (character's left chest), u < 0.5 toward -X (character's right chest).
  const frontCenterX = 256;

  // Vertical front zipper placket
  ctx.fillStyle = '#3c748a';
  ctx.fillRect(frontCenterX - 7, 56, 14, 456);
  ctx.strokeStyle = '#2d5c6e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(frontCenterX, 56);
  ctx.lineTo(frontCenterX, 512);
  ctx.stroke();

  // Subtle horizontal seam & side pocket lines
  ctx.strokeStyle = 'rgba(32, 68, 82, 0.32)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(frontCenterX - 88, 295);
  ctx.lineTo(frontCenterX - 62, 415);
  ctx.moveTo(frontCenterX + 88, 295);
  ctx.lineTo(frontCenterX + 62, 415);
  ctx.stroke();

  // V-neck collar opening showing dark charcoal inner t-shirt
  ctx.fillStyle = '#1e2228';
  ctx.beginPath();
  ctx.moveTo(frontCenterX - 42, 0);
  ctx.lineTo(frontCenterX + 42, 0);
  ctx.lineTo(frontCenterX, 92);
  ctx.closePath();
  ctx.fill();

  // Inner teal collar trim along the V-neck
  ctx.strokeStyle = '#36687a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(frontCenterX - 44, 0);
  ctx.lineTo(frontCenterX, 94);
  ctx.lineTo(frontCenterX + 44, 0);
  ctx.stroke();

  // Left-chest outdoor jacket logo (THE NORTH FACE-style half dome + stacked text)
  const logoX = frontCenterX + 48;
  const logoY = 166;
  ctx.fillStyle = '#26343c';
  ctx.font = '800 13px "Nunito", "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE', logoX - 2, logoY - 12);
  ctx.fillText('NORTH', logoX - 2, logoY + 1);
  ctx.fillText('FACE', logoX - 2, logoY + 14);

  // Three curved half-dome stripes right beside the text
  ctx.strokeStyle = '#26343c';
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(logoX + 5, logoY + 18, 12 + i * 7.5, -Math.PI * 0.5, 0);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a subtle warm peach face texture with light realistic stubble dots
 * around the upper lip & chin (just like the reference photo!) and soft rosy cheeks.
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

  // Subtle light moustache & chin stubble dots (matching the photo!)
  ctx.fillStyle = 'rgba(84, 60, 46, 0.32)';
  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  // Upper lip stubble
  for (let i = 0; i < 42; i++) {
    const sx = cx + (rand() - 0.5) * 68;
    const sy = 310 + (rand() - 0.5) * 14;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.3 + rand() * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Chin stubble
  for (let i = 0; i < 65; i++) {
    const ang = rand() * Math.PI * 2;
    const rad = Math.sqrt(rand());
    const sx = cx + Math.cos(ang) * rad * 44;
    const sy = 358 + Math.sin(ang) * rad * 22;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.3 + rand() * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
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
  private readonly mouthShock: THREE.Mesh;
  private readonly leftArmPivot: THREE.Group;
  private readonly rightArmPivot: THREE.Group;
  private readonly leftLegPivot: THREE.Group;
  private readonly rightLegPivot: THREE.Group;
  private readonly phoneGroup: THREE.Group;

  private readonly hitBurstGroup: THREE.Group;
  private readonly hitStars: KickStarParticle[] = [];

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

    const jacketMat = createFabricMaterial({
      map: jacketTex,
      bumpMap: fabricBump,
      bumpScale: 0.008,
      roughness: 0.62,
      metalness: 0.04,
    });
    const jacketSleeveMat = createFabricMaterial({
      color: '#4c8da5',
      bumpMap: fabricBump,
      bumpScale: 0.008,
      roughness: 0.62,
      metalness: 0.04,
    });
    const jacketCollarMat = createFabricMaterial({
      color: '#3a7186',
      roughness: 0.7,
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
    const hairMat = new THREE.MeshStandardMaterial({
      color: '#6e4328',
      roughness: 0.86,
      metalness: 0.02,
    });
    const hairHighlightMat = new THREE.MeshStandardMaterial({
      color: '#885736',
      roughness: 0.84,
      metalness: 0.02,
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
      color: '#3b7388',
      roughness: 0.68,
    });

    // --- TORSO (Teal North Face Windbreaker) ---
    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.set(0, 1.02, 0);
    this.visualRoot.add(this.bodyGroup);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.68, 22), jacketMat);
    // Rotate so u=0.5 of cylinder faces +Z
    torso.rotation.y = Math.PI;
    torso.scale.set(1.06, 1.0, 0.78);
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.bodyGroup.add(torso);

    // Soft rounded shoulders & jacket hem
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.275, 18, 12), jacketSleeveMat);
    shoulderCap.position.y = 0.29;
    shoulderCap.scale.set(1.08, 0.45, 0.8);
    shoulderCap.castShadow = true;
    this.bodyGroup.add(shoulderCap);

    const hemRing = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.045, 10, 22), jacketCollarMat);
    hemRing.rotation.x = Math.PI / 2;
    hemRing.scale.set(1.06, 0.78, 1.0);
    hemRing.position.y = -0.32;
    this.bodyGroup.add(hemRing);

    // Metallic silver zipper pull tab right below V-neck!
    const zipperMat = new THREE.MeshStandardMaterial({
      color: '#d8e0e6',
      roughness: 0.25,
      metalness: 0.8,
    });
    const zipperPull = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.072, 0.02), zipperMat);
    zipperPull.position.set(0, 0.14, 0.232);
    zipperPull.rotation.x = 0.12;
    this.bodyGroup.add(zipperPull);

    // Jacket stand-up collar & folded hood on the back of the neck
    const collarArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.058, 10, 20, Math.PI * 1.45),
      jacketCollarMat
    );
    collarArc.rotation.x = Math.PI / 2;
    collarArc.rotation.z = Math.PI * 0.78;
    collarArc.position.set(0, 0.36, -0.02);
    collarArc.castShadow = true;
    this.bodyGroup.add(collarArc);

    const foldedHood = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), jacketSleeveMat);
    foldedHood.position.set(0, 0.32, -0.17);
    foldedHood.scale.set(1.12, 0.52, 0.72);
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
    const browMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.85 });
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

    const shockInnerMat = new THREE.MeshStandardMaterial({ color: '#7a2c30', roughness: 0.7 });
    this.mouthShock = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), shockInnerMat);
    this.mouthShock.position.set(0, 0.135, 0.274);
    this.mouthShock.scale.set(0.9, 1.15, 0.45);
    this.mouthShock.visible = false;
    this.headGroup.add(this.mouthShock);

    // --- MESSY CHESTNUT-BROWN HAIR (tousled bangs + fluffy crown tufts) ---
    const hairGroup = new THREE.Group();
    hairGroup.position.set(0, 0.27, 0);
    this.headGroup.add(hairGroup);

    // Main hair cap wrapping back & top of head
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.326, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.position.set(0, 0.025, -0.025);
    hairCap.rotation.x = -0.22;
    hairCap.scale.set(1.01, 1.08, 1.03);
    hairCap.castShadow = true;
    hairGroup.add(hairCap);

    // Back hair volume
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.285, 16, 14), hairMat);
    backHair.position.set(0, -0.03, -0.095);
    backHair.scale.set(1.03, 0.98, 0.88);
    backHair.castShadow = true;
    hairGroup.add(backHair);

    // Tousled messy hair tufts around crown, temples, and swept forehead bangs
    const hairTufts: Array<[number, number, number, number, number, number, number, boolean]> = [
      // [x, y, z, rx, ry, rz, scale, highlight]
      [-0.16, 0.24, 0.16, 0.35, -0.2, 0.55, 1.05, false],
      [-0.04, 0.26, 0.2, 0.42, 0.1, 0.22, 1.12, true],
      [0.08, 0.25, 0.19, 0.4, 0.15, -0.35, 1.08, false],
      [0.19, 0.22, 0.14, 0.3, 0.25, -0.62, 0.98, true],
      [-0.25, 0.15, 0.06, 0.15, -0.3, 0.85, 0.95, false],
      [0.25, 0.15, 0.06, 0.15, 0.3, -0.85, 0.95, true],
      [-0.12, 0.32, 0.02, -0.1, 0, 0.4, 1.15, true],
      [0.03, 0.34, 0.0, -0.05, 0, -0.15, 1.18, false],
      [0.16, 0.31, -0.02, -0.1, 0, -0.48, 1.08, true],
      [-0.22, 0.26, -0.08, -0.25, 0, 0.72, 1.0, false],
      [0.22, 0.26, -0.08, -0.25, 0, -0.72, 1.0, false],
    ];
    const tuftGeo = new THREE.ConeGeometry(0.085, 0.22, 9);
    for (const [tx, ty, tz, rx, ry, rz, sc, hi] of hairTufts) {
      const tuft = new THREE.Mesh(tuftGeo, hi ? hairHighlightMat : hairMat);
      tuft.position.set(tx, ty, tz);
      tuft.rotation.set(rx, ry, rz);
      tuft.scale.set(sc * 1.05, sc, sc * 0.78);
      tuft.castShadow = true;
      hairGroup.add(tuft);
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

    // --- ARMS (Teal jacket sleeves + warm peach hands) ---
    const buildArm = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.33, 0.24, 0);

      const sleeve = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.092, 0.38, 8, 14),
        jacketSleeveMat
      );
      sleeve.position.y = -0.23;
      sleeve.castShadow = true;
      pivot.add(sleeve);

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.072, 0.06, 12), jacketCollarMat);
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
    this.phoneGroup.position.set(0.11, -0.52, 0.08);
    this.phoneGroup.rotation.set(-0.35, -0.18, 0.08);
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
    this.phoneGroup.add(phoneShell, phoneScreen);
    this.phoneGroup.visible = false;
    this.rightArmPivot.add(this.phoneGroup);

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
    this.dialogueCloud = new DialogueCloud('founderWang', '#4b8ca4', 1.1, 7);
    this.dialogueCloud.sprite.position.set(0, 2.88, 0);
    this.root.add(this.dialogueCloud.sprite);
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

  public update(opts: FounderWangUpdateOptions): void {
    const { dt, elapsed, pose, moveSpeed = 0 } = opts;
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

    // Mouth expression: surprised "O" right when getting kicked!
    this.mouthSmile.visible = !isFlinching;
    this.mouthShock.visible = isFlinching;

    // Base animation targets
    const isLying = pose === 'bedPhone' || pose === 'sofaTv';
    const targetLie = isLying ? -Math.PI / 2 : 0;
    this.lieAngle = THREE.MathUtils.lerp(this.lieAngle, targetLie, 1 - Math.exp(-12 * dt));
    this.visualRoot.rotation.x = this.lieAngle;
    this.dialogueCloud.setVerticalOffset(isLying ? -1.25 : 0);

    this.phoneGroup.visible = pose === 'bedPhone';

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

    if (pose === 'walk' || pose === 'leave' || pose === 'treadmillWalk') {
      const rate =
        pose === 'treadmillWalk' ? 7.6 : Math.max(5.5, moveSpeed * 3.1);
      this.walkPhase += dt * rate;
      const swing = Math.sin(this.walkPhase);
      bodyY = 1.02 + Math.abs(swing) * (pose === 'treadmillWalk' ? 0.065 : 0.055);
      bodyRotZ = swing * 0.04;
      bodyRotX = pose === 'treadmillWalk' ? 0.08 : 0.04;
      leftLegX = swing * (pose === 'treadmillWalk' ? 0.62 : 0.56);
      rightLegX = -swing * (pose === 'treadmillWalk' ? 0.62 : 0.56);
      leftArmX = pose === 'treadmillWalk' ? -0.35 - swing * 0.42 : -swing * 0.45;
      rightArmX = pose === 'treadmillWalk' ? -0.35 + swing * 0.42 : swing * 0.45;
      // Friendly looking around while patrolling (or checking treadmill console)
      headRotY =
        pose === 'treadmillWalk'
          ? Math.sin(elapsed * 1.1) * 0.12
          : Math.sin(elapsed * 1.4) * 0.24;
      if (pose === 'leave') {
        // Wave goodbye while strolling away!
        rightArmX = -2.45;
        rightArmZ = -0.35 + Math.sin(elapsed * 11) * 0.28;
      }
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

    const k = 1 - Math.exp(-13 * dt);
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
  }
}
