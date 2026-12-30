import * as THREE from 'three';
import { createFabricMaterial } from '../config/performance';
import {
  createPlushFurTexture,
  getFabricBumpTexture,
  getPlushBumpTexture,
} from '../textures/proceduralTextures';
import { DialogueCloud } from './DialogueCloud';

export type StinkyDogVariant = 'black' | 'white';

export type StinkyDogPose =
  | 'idle'
  | 'walk'
  | 'taunt'
  | 'stinkyKick'
  | 'holdPlaque'
  | 'shocked'
  | 'knockedDown'
  | 'flee';

export interface StinkyDogUpdateOptions {
  dt: number;
  elapsed: number;
  pose: StinkyDogPose;
  moveSpeed?: number;
  stinkIntensity?: number;
}

interface StinkPuff {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  phase: number;
  angle: number;
  radius: number;
}

/**
 * Procedural 3D plush dog doll modeled after the user's two Gaspard & Lisa-style
 * Stinky-Foot Sect (臭腳門) plush dogs:
 * - Black Dog (黑狗): jet-black terry plush, coral-red oval nose with stitched rim,
 *   yellow embroidered ring eyes, medium-blue fleece scarf, tall upright ears, long thin tail.
 * - White Dog (白狗): cream-white terry plush, black oval nose, black dot eyes,
 *   crimson-red fleece scarf, tall upright ears, long thin tail.
 */
export class StinkyDogDoll {
  public readonly variant: StinkyDogVariant;
  public readonly root: THREE.Group;
  public readonly visualRoot: THREE.Group;
  public readonly plaqueAnchor: THREE.Group;
  public readonly dialogueCloud: DialogueCloud;

  private readonly bodyGroup: THREE.Group;
  private readonly headGroup: THREE.Group;
  private readonly leftEarPivot: THREE.Group;
  private readonly rightEarPivot: THREE.Group;
  private readonly leftArmPivot: THREE.Group;
  private readonly rightArmPivot: THREE.Group;
  private readonly leftLegPivot: THREE.Group;
  private readonly rightLegPivot: THREE.Group;
  private readonly tailPivot: THREE.Group;

  private readonly stinkGroup: THREE.Group;
  private readonly stinkPuffs: StinkPuff[] = [];

  private animTime = 0;
  private walkPhase = 0;
  private lieAngle = 0;

  constructor(variant: StinkyDogVariant) {
    this.variant = variant;
    const isBlack = variant === 'black';

    this.root = new THREE.Group();
    this.visualRoot = new THREE.Group();
    this.root.add(this.visualRoot);

    const furColor = isBlack ? '#17181c' : '#f3f0e8';
    const scarfColor = isBlack ? '#387ab8' : '#a81c2b';
    const noseColor = isBlack ? '#cc4d48' : '#151518';
    const noseRimColor = isBlack ? '#96312e' : '#101012';

    const furTex = createPlushFurTexture(furColor, isBlack ? 901 : 902);
    const plushBump = getPlushBumpTexture();
    const fabricBump = getFabricBumpTexture();

    const plushMat = createFabricMaterial({
      map: furTex,
      bumpMap: plushBump,
      bumpScale: 0.018,
      roughness: 0.94,
      metalness: 0.0,
    });

    const scarfMat = createFabricMaterial({
      color: scarfColor,
      bumpMap: fabricBump,
      bumpScale: 0.01,
      roughness: 0.88,
      metalness: 0.0,
    });

    const noseMat = createFabricMaterial({
      color: noseColor,
      roughness: 0.84,
      metalness: 0.0,
    });

    const noseRimMat = createFabricMaterial({
      color: noseRimColor,
      roughness: 0.88,
      metalness: 0.0,
    });

    // --- BODY ---
    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.set(0, 0.72, 0);
    this.visualRoot.add(this.bodyGroup);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.34, 10, 18), plushMat);
    torso.scale.set(1.0, 1.0, 0.86);
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.bodyGroup.add(torso);

    // --- FLEECE NECK SCARF (wrapped ring + front knot + 2 dangling tails) ---
    const scarfGroup = new THREE.Group();
    scarfGroup.position.set(0, 0.31, 0.01);
    this.bodyGroup.add(scarfGroup);

    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.062, 10, 22), scarfMat);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.scale.set(1.02, 0.92, 1.05);
    scarfRing.castShadow = true;
    scarfGroup.add(scarfRing);

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), scarfMat);
    knot.position.set(0.02, -0.02, 0.19);
    knot.scale.set(1.2, 0.9, 0.85);
    scarfGroup.add(knot);

    const tailLeft = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.36, 0.028), scarfMat);
    tailLeft.position.set(-0.045, -0.2, 0.22);
    tailLeft.rotation.set(-0.08, 0.08, -0.1);
    tailLeft.castShadow = true;
    scarfGroup.add(tailLeft);

    const tailRight = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.31, 0.028), scarfMat);
    tailRight.position.set(0.09, -0.16, 0.215);
    tailRight.rotation.set(-0.1, -0.1, 0.42);
    tailRight.castShadow = true;
    scarfGroup.add(tailRight);

    // --- HEAD (distinctive elongated horizontal snout like Gaspard & Lisa!) ---
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.41, 0.02);
    this.bodyGroup.add(this.headGroup);

    // Cranium (back of head)
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 16), plushMat);
    cranium.position.set(0, 0.2, -0.02);
    cranium.scale.set(0.95, 1.04, 1.04);
    cranium.castShadow = true;
    cranium.receiveShadow = true;
    this.headGroup.add(cranium);

    // Elongated horizontal muzzle / snout extending forward (+Z)
    const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.205, 0.28, 12, 18), plushMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.21, 0.16);
    snout.scale.set(0.96, 1.0, 0.92);
    snout.castShadow = true;
    snout.receiveShadow = true;
    this.headGroup.add(snout);

    // Big oval plush nose at the tip of the snout
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), noseMat);
    nose.position.set(0, 0.215, 0.475);
    nose.scale.set(1.24, 0.88, 0.42);
    nose.castShadow = true;
    this.headGroup.add(nose);

    if (isBlack) {
      // Stitched darker red rim around the coral-red nose
      const noseRim = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.015, 8, 20), noseRimMat);
      noseRim.position.set(0, 0.215, 0.468);
      noseRim.scale.set(1.25, 0.88, 0.6);
      this.headGroup.add(noseRim);
    }

    // Side-placed eyes (yellow rings on black dog; black dots on white dog)
    if (isBlack) {
      const yellowRingMat = new THREE.MeshStandardMaterial({
        color: '#ebcf54',
        emissive: '#3d3008',
        emissiveIntensity: 0.25,
        roughness: 0.5,
      });
      const pupilMat = new THREE.MeshStandardMaterial({ color: '#0d0e10', roughness: 0.6 });
      for (const side of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.014, 8, 18), yellowRingMat);
        ring.position.set(side * 0.212, 0.275, 0.085);
        ring.rotation.y = side * (Math.PI / 2 - 0.18);
        this.headGroup.add(ring);

        const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.036, 14), pupilMat);
        pupil.position.set(side * 0.21, 0.275, 0.085);
        pupil.rotation.y = side * (Math.PI / 2 - 0.18);
        this.headGroup.add(pupil);
      }
    } else {
      const blackEyeMat = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.45 });
      for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 12), blackEyeMat);
        eye.position.set(side * 0.208, 0.275, 0.105);
        eye.scale.set(0.45, 1.0, 1.05);
        this.headGroup.add(eye);
      }
    }

    // --- TALL UPRIGHT NARROW EARS ---
    const buildEar = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.115, 0.4, -0.075);
      pivot.rotation.set(-0.08, 0, -side * 0.16);
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.34, 8, 14), plushMat);
      ear.position.y = 0.2;
      ear.scale.set(0.92, 1.0, 0.78);
      ear.castShadow = true;
      pivot.add(ear);
      return pivot;
    };
    this.leftEarPivot = buildEar(-1);
    this.rightEarPivot = buildEar(1);
    this.headGroup.add(this.leftEarPivot, this.rightEarPivot);

    // --- SLENDER PLUSH ARMS ---
    const buildArm = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.24, 0.2, 0.02);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.32, 8, 14), plushMat);
      arm.position.y = -0.2;
      arm.castShadow = true;
      pivot.add(arm);
      return pivot;
    };
    this.leftArmPivot = buildArm(-1);
    this.rightArmPivot = buildArm(1);
    this.bodyGroup.add(this.leftArmPivot, this.rightArmPivot);

    // Plaque anchor at the dog's left (-X) side so White Dog carries the vertical plaque by hand
    this.plaqueAnchor = new THREE.Group();
    this.plaqueAnchor.position.set(-0.66, 0.04, 0.14);
    this.bodyGroup.add(this.plaqueAnchor);

    // --- SLENDER PLUSH LEGS ---
    const buildLeg = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.125, -0.26, 0.0);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.34, 8, 14), plushMat);
      leg.position.y = -0.22;
      leg.castShadow = true;
      pivot.add(leg);
      return pivot;
    };
    this.leftLegPivot = buildLeg(-1);
    this.rightLegPivot = buildLeg(1);
    this.bodyGroup.add(this.leftLegPivot, this.rightLegPivot);

    // --- LONG THIN TAIL (signature silhouette from back/side photos!) ---
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, -0.2, -0.2);
    this.tailPivot.rotation.x = -0.78;
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.34, 8, 12), plushMat);
    tail.position.set(0, -0.18, -0.02);
    tail.castShadow = true;
    this.tailPivot.add(tail);
    this.bodyGroup.add(this.tailPivot);

    // --- GREEN STINKY-FOOT AURA PUFFS ---
    this.stinkGroup = new THREE.Group();
    this.stinkGroup.visible = false;
    this.root.add(this.stinkGroup);

    const puffGeo = new THREE.SphereGeometry(0.16, 10, 10);
    for (let i = 0; i < 10; i++) {
      const color = i % 2 === 0 ? '#78d64b' : '#b7e84a';
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(puffGeo, mat);
      this.stinkGroup.add(mesh);
      this.stinkPuffs.push({
        mesh,
        mat,
        phase: i / 10,
        angle: (i / 10) * Math.PI * 2,
        radius: 0.24 + (i % 3) * 0.12,
      });
    }

    // --- 3D DIALOGUE CLOUD ---
    const cloudAccent = isBlack ? '#387ab8' : '#a81c2b';
    this.dialogueCloud = new DialogueCloud(
      isBlack ? 'stinkyBlackDog' : 'stinkyWhiteDog',
      cloudAccent,
      0.86,
      isBlack ? 1 : 2
    );
    this.dialogueCloud.setAutoChatter(false);
    this.dialogueCloud.sprite.position.set(0, 2.25, 0);
    this.root.add(this.dialogueCloud.sprite);
  }

  public update(opts: StinkyDogUpdateOptions): void {
    const { dt, elapsed, pose, moveSpeed = 0, stinkIntensity = 0 } = opts;
    this.animTime += dt;

    // Knockdown body lie-down transition
    const targetLie = pose === 'knockedDown' ? -Math.PI / 2 : 0;
    this.lieAngle = THREE.MathUtils.lerp(this.lieAngle, targetLie, 1 - Math.exp(-12 * dt));
    this.visualRoot.rotation.x = this.lieAngle;
    this.visualRoot.position.y = THREE.MathUtils.lerp(
      this.visualRoot.position.y,
      pose === 'knockedDown' ? 0.24 : 0,
      1 - Math.exp(-12 * dt)
    );

    // Reset default transforms
    let bodyY = 0.72;
    let bodyRotZ = 0;
    let bodyRotX = 0;
    let headRotX = 0;
    let headRotY = 0;
    let leftArmX = 0;
    let leftArmZ = -0.18;
    let rightArmX = 0;
    let rightArmZ = 0.18;
    let leftLegX = 0;
    let rightLegX = 0;
    let tailWag = Math.sin(this.animTime * 4.5) * 0.22;

    const carryingPlaque = this.plaqueAnchor.children.some((c) => c.visible);

    if (pose === 'walk' || pose === 'flee') {
      const rate = pose === 'flee' ? 14 : Math.max(6, moveSpeed * 3.4);
      this.walkPhase += dt * rate;
      const swing = Math.sin(this.walkPhase);
      bodyY = 0.72 + Math.abs(swing) * (pose === 'flee' ? 0.12 : 0.06);
      bodyRotZ = swing * (pose === 'flee' ? 0.12 : 0.05);
      bodyRotX = pose === 'flee' ? 0.22 : 0.06;
      leftLegX = swing * (pose === 'flee' ? 0.85 : 0.55);
      rightLegX = -swing * (pose === 'flee' ? 0.85 : 0.55);
      if (pose === 'walk' && carryingPlaque) {
        leftArmX = -0.38;
        leftArmZ = -0.36;
      } else {
        leftArmX = pose === 'flee' ? -2.2 + swing * 0.4 : -swing * 0.45;
      }
      rightArmX = pose === 'flee' ? -2.2 - swing * 0.4 : swing * 0.45;
      tailWag = Math.sin(this.walkPhase * 1.4) * 0.45;
    } else if (pose === 'taunt') {
      const s = Math.sin(this.animTime * 6.5);
      bodyY = 0.72 + Math.abs(s) * 0.06;
      bodyRotZ = s * 0.08;
      headRotY = Math.sin(this.animTime * 3.2) * 0.18;
      leftArmX = -0.85 + s * 0.25;
      leftArmZ = -0.45;
      rightArmX = -1.15 - s * 0.3;
      rightArmZ = 0.45;
      // Cockily lifting one stinky foot!
      rightLegX = -0.65 - Math.max(0, s) * 0.25;
    } else if (pose === 'stinkyKick') {
      const s = Math.sin(this.animTime * 12);
      bodyY = 0.78 + Math.abs(s) * 0.08;
      bodyRotX = -0.22;
      bodyRotZ = -0.16;
      leftArmX = -1.2;
      leftArmZ = -0.65;
      rightArmX = -0.65;
      rightArmZ = 0.7;
      // High stinky kick thrust forward!
      rightLegX = -1.35 + s * 0.18;
      leftLegX = 0.22;
      tailWag = s * 0.55;
    } else if (pose === 'holdPlaque') {
      const bob = Math.sin(this.animTime * 3.2) * 0.025;
      bodyY = 0.72 + bob;
      headRotY = Math.sin(this.animTime * 2.1) * 0.12;
      // Left paw holds the vertical plaque at the dog's side; right arm rests smugly
      leftArmX = -0.38;
      leftArmZ = -0.36;
      rightArmX = -0.25 + Math.sin(this.animTime * 3.2) * 0.1;
      rightArmZ = 0.28;
    } else if (pose === 'shocked') {
      const shake = Math.sin(this.animTime * 26);
      bodyY = 0.76 + Math.abs(shake) * 0.06;
      bodyRotX = -0.18;
      bodyRotZ = shake * 0.12;
      headRotX = -0.22;
      leftArmX = -2.35;
      rightArmX = -2.35;
      leftArmZ = -0.55;
      rightArmZ = 0.55;
    } else if (pose === 'knockedDown') {
      const twitch = Math.sin(this.animTime * 9) * 0.12;
      leftArmX = -0.6 + twitch;
      rightArmX = -0.8 - twitch;
      leftArmZ = -0.8;
      rightArmZ = 0.8;
      leftLegX = 0.25 + twitch;
      rightLegX = -0.25 - twitch;
    } else {
      // idle
      bodyY = 0.72 + Math.sin(this.animTime * 2.4) * 0.02;
    }

    const alpha = 1 - Math.exp(-14 * dt);
    this.bodyGroup.position.y = THREE.MathUtils.lerp(this.bodyGroup.position.y, bodyY, alpha);
    this.bodyGroup.rotation.z = THREE.MathUtils.lerp(this.bodyGroup.rotation.z, bodyRotZ, alpha);
    this.bodyGroup.rotation.x = THREE.MathUtils.lerp(this.bodyGroup.rotation.x, bodyRotX, alpha);
    this.headGroup.rotation.x = THREE.MathUtils.lerp(this.headGroup.rotation.x, headRotX, alpha);
    this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, headRotY, alpha);
    this.leftArmPivot.rotation.x = THREE.MathUtils.lerp(this.leftArmPivot.rotation.x, leftArmX, alpha);
    this.leftArmPivot.rotation.z = THREE.MathUtils.lerp(this.leftArmPivot.rotation.z, leftArmZ, alpha);
    this.rightArmPivot.rotation.x = THREE.MathUtils.lerp(this.rightArmPivot.rotation.x, rightArmX, alpha);
    this.rightArmPivot.rotation.z = THREE.MathUtils.lerp(this.rightArmPivot.rotation.z, rightArmZ, alpha);
    this.leftLegPivot.rotation.x = THREE.MathUtils.lerp(this.leftLegPivot.rotation.x, leftLegX, alpha);
    this.rightLegPivot.rotation.x = THREE.MathUtils.lerp(this.rightLegPivot.rotation.x, rightLegX, alpha);
    this.tailPivot.rotation.z = tailWag;

    // Gentle ear bounce
    const earBounce = Math.sin(this.animTime * 5.2) * 0.04;
    this.leftEarPivot.rotation.x = -0.08 + earBounce;
    this.rightEarPivot.rotation.x = -0.08 - earBounce;

    // Stink aura puffs rising from the dog's feet!
    if (stinkIntensity > 0.02) {
      this.stinkGroup.visible = true;
      for (const p of this.stinkPuffs) {
        p.phase = (p.phase + dt * (0.55 + stinkIntensity * 0.45)) % 1;
        const t = p.phase;
        const r = p.radius + t * 0.55;
        const ang = p.angle + this.animTime * 1.9;
        p.mesh.position.set(
          Math.cos(ang) * r,
          0.14 + t * 1.35,
          Math.sin(ang) * r + (pose === 'stinkyKick' ? 0.35 + t * 0.55 : 0)
        );
        const s = 0.45 + Math.sin(t * Math.PI) * (0.85 + stinkIntensity * 0.55);
        p.mesh.scale.setScalar(s);
        p.mat.opacity = Math.sin(t * Math.PI) * 0.58 * Math.min(1, stinkIntensity);
      }
    } else {
      this.stinkGroup.visible = false;
    }

    this.dialogueCloud.update(dt, elapsed, false, 0, false, false, true);
  }
}
