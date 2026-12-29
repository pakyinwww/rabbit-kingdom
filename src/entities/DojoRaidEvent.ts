import * as THREE from 'three';
import { lerpAngle, yawToward } from '../utils/angles';
import { t, type DojoRaidSpeaker } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';
import { getActivityApproachSpeed } from '../systems/ActivityLeaseSystem';
import {
  cancelNpcBbq,
  cancelNpcClothingStall,
  cancelNpcMulledWine,
  cancelNpcPark,
  cancelNpcPond,
  clearInteraction,
  stepRabbitTowardTarget,
  type RabbitActor,
} from './rabbitFamily';
import type { KungFuPose, RabbitExpression } from './RabbitDoll';
import { StinkyDogDoll, type StinkyDogPose } from './StinkyDogDoll';

export type DojoRaidSoundCue =
  | 'gong'
  | 'whoosh'
  | 'punch'
  | 'heavyKO'
  | 'woodSmash'
  | 'stinkBlast'
  | 'victoryCheer';

export type DojoRaidBeatId =
  | 'arrival'
  | 'plaque'
  | 'blackDogEnter'
  | 'barnabyStepUp'
  | 'barnabyStinkKO'
  | 'thickFootEnter'
  | 'heroStruggle'
  | 'noseFlower'
  | 'flowerScold'
  | 'finalClash'
  | 'finalKO'
  | 'smashPlaque'
  | 'victory';

const BEAT_ORDER: DojoRaidBeatId[] = [
  'arrival',
  'plaque',
  'blackDogEnter',
  'barnabyStepUp',
  'barnabyStinkKO',
  'thickFootEnter',
  'heroStruggle',
  'noseFlower',
  'flowerScold',
  'finalClash',
  'finalKO',
  'smashPlaque',
  'victory',
];

interface SpectatorSlot {
  actor: RabbitActor;
  targetPos: THREE.Vector3;
  hopPhase: number;
  cheerCooldown: number;
}

interface PlaqueShard {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
}

interface PetalParticle {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  phase: number;
  angle: number;
}

interface StinkBurstPuff {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export interface DojoRaidCameraDirective {
  camPos: THREE.Vector3;
  lookAt: THREE.Vector3;
  fovScale: number;
  smoothSpeed: number;
}

/**
 * Paints the vertical martial-arts challenge plaque "兔村病夫" onto a high-DPI canvas texture.
 */
function createPlaqueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Aged parchment / pale wood board fill
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#f4e7c8');
  grad.addColorStop(0.5, '#ebd8b0');
  grad.addColorStop(1, '#dfc694');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical wood grain lines
  ctx.strokeStyle = 'rgba(130, 92, 46, 0.14)';
  ctx.lineWidth = 2;
  for (let x = 12; x < canvas.width; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + Math.sin(x * 0.15) * 3, canvas.height);
    ctx.stroke();
  }

  // Inner ornate red/gold border
  ctx.strokeStyle = '#7c2b1e';
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
  ctx.strokeStyle = '#c89b3c';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);

  // Bold vertical ink calligraphy: 兔村病夫
  ctx.fillStyle = '#181412';
  ctx.font = '900 88px "DFKai-SB", "KaiTi", "STKaiti", "Noto Serif TC", "Microsoft JhengHei", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = ['兔', '村', '病', '夫'];
  const startY = 98;
  const stepY = 104;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], canvas.width / 2, startY + i * stepY);
  }

  // Little red sect seal stamp at the bottom-left
  ctx.fillStyle = '#b42318';
  ctx.fillRect(34, 418, 24, 42);
  ctx.fillStyle = '#f4e7c8';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('臭', 46, 431);
  ctx.fillText('腳', 46, 449);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Full cinematic "有人踢館" (Dojo Raid!) movie story event at the outdoor Boxing Ring:
 * 1. Stinky-Foot Sect (臭腳門) Black Dog & White Dog storm the village boxing ring;
 *    the entire village rushes over to gather around the ring.
 * 2. White Dog holds the vertical "兔村病夫" plaque at its side while Black Dog enters the ring.
 * 3. Uninvolved 巨B (Barnaby) steps into the ring to keep Rabbit Kingdom order —
 *    and gets knocked out by Black Dog's stinky-foot blast!
 * 4. 粗腳兔 (Thick-Foot Rabbit) leaps in, shatters the "兔村病夫" plaque with a flying kick,
 *    sticks a fragrant flower on its nose to block the stink, and KOs the Black Dog!
 */
export class DojoRaidEvent {
  private readonly scene: THREE.Scene;
  private readonly ringCenter: THREE.Vector3;
  private readonly stageTopCenter: THREE.Vector3;
  private readonly colliders: CircleCollider[];
  private readonly rabbits: RabbitActor[];
  private readonly onImpactFlash: () => void;
  public onSoundCue: ((cue: DojoRaidSoundCue) => void) | null = null;
  public onStoryLineShown: ((speaker: string, text: string) => void) | null = null;
  public onStoryEnd: (() => void) | null = null;

  private readonly barnaby: RabbitActor | null;
  private readonly sleepyTraitor: RabbitActor | null;
  private readonly bigB: RabbitActor | null;
  private readonly bigB2: RabbitActor | null;
  private readonly thickFootHero: RabbitActor | null;
  private readonly thickFootTwin: RabbitActor | null;

  private readonly blackDog: StinkyDogDoll;
  private readonly whiteDog: StinkyDogDoll;

  // Intact "兔村病夫" vertical plaque & shattered wood shards
  private readonly plaqueGroup: THREE.Group;
  private readonly shardsGroup: THREE.Group;
  private readonly shards: PlaqueShard[] = [];
  private plaqueShattered = false;

  // Stink blast wave particles, thrown flower prop, medical stretcher & nose-flower sparkle petals
  private readonly stinkBurstGroup: THREE.Group;
  private readonly stinkBurstPuffs: StinkBurstPuff[] = [];
  private readonly thrownFlowerGroup: THREE.Group;
  private readonly stretcherGroup: THREE.Group;
  private readonly petalGroup: THREE.Group;
  private readonly petals: PetalParticle[] = [];

  private active = false;
  private beatIndex = 0;
  private beatTimer = 0;
  private totalTimer = 0;
  private cameraShake = 0;

  // Typewriter dialogue state
  private fullDialogueText = '';
  private revealedChars = 0;
  private charAccum = 0;

  // Spectators gathered around the ring
  private readonly spectators: SpectatorSlot[] = [];

  // Per-actor anti-stuck detour trackers so rabbits walking from far across the village never freeze on obstacles
  private readonly stuckTrackers = new Map<
    RabbitActor,
    {
      lastX: number;
      lastZ: number;
      stuckTime: number;
      totalStuck: number;
      detourSign: number;
      detourTimer: number;
    }
  >();

  // Rabbits that were standing ON the boxing ring when the movie started and need to jump down first
  private readonly ringJumpOuts = new Map<
    RabbitActor,
    {
      startX: number;
      startY: number;
      startZ: number;
      endX: number;
      endY: number;
      endZ: number;
      t: number;
      dur: number;
    }
  >();

  // Reusable camera vectors
  private readonly camPos = new THREE.Vector3();
  private readonly camLookAt = new THREE.Vector3();

  // One-shot trigger flags per beat
  private triggeredStinkBlast = false;
  private triggeredCarryOut = false;
  private triggeredPlaqueSmash = false;
  private triggeredFlowerCatch = false;
  private triggeredClash1 = false;
  private triggeredClash2 = false;
  private triggeredFinalImpact = false;
  private barnabyCarryProgress = 0;

  constructor(
    scene: THREE.Scene,
    ringCenter: THREE.Vector3,
    stageTopCenter: THREE.Vector3,
    rabbits: RabbitActor[],
    colliders: CircleCollider[],
    onImpactFlash: () => void
  ) {
    this.scene = scene;
    this.ringCenter = ringCenter.clone();
    this.stageTopCenter = stageTopCenter.clone();
    this.rabbits = rabbits;
    this.colliders = colliders;
    this.onImpactFlash = onImpactFlash;

    const byId = (id: string) => rabbits.find((r) => r.doll.config.id === id) ?? null;
    this.barnaby = byId('barnaby');
    this.sleepyTraitor = byId('bluebell');
    this.bigB = byId('heartie');
    this.bigB2 = byId('peachy');
    this.thickFootHero = byId('ribbonWhite');
    this.thickFootTwin = byId('ribbonTan');

    // --- Two Stinky-Foot Sect Plush Dogs ---
    this.blackDog = new StinkyDogDoll('black');
    this.blackDog.root.scale.setScalar(1.06);
    this.blackDog.root.visible = false;
    this.scene.add(this.blackDog.root);

    this.whiteDog = new StinkyDogDoll('white');
    this.whiteDog.root.scale.setScalar(1.0);
    this.whiteDog.root.visible = false;
    this.scene.add(this.whiteDog.root);

    // --- Ornate Vertical "兔村病夫" Wooden Plaque ---
    this.plaqueGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: '#5c341d', roughness: 0.72 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#d9ad48',
      roughness: 0.42,
      metalness: 0.35,
    });
    const plaqueTex = createPlaqueTexture();
    const boardMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.78 });

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.32, 0.08), frameMat);
    frame.castShadow = true;
    const faceFront = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.2), boardMat);
    faceFront.position.z = 0.043;
    const faceBack = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.2), boardMat);
    faceBack.position.z = -0.043;
    faceBack.rotation.y = Math.PI;

    // Gold corner studs
    for (const sx of [-0.28, 0.28]) {
      for (const sy of [-0.6, 0.6]) {
        const stud = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.095), goldMat);
        stud.position.set(sx, sy, 0);
        this.plaqueGroup.add(stud);
      }
    }

    this.plaqueGroup.add(frame, faceFront, faceBack);
    this.plaqueGroup.visible = false;
    this.whiteDog.plaqueAnchor.add(this.plaqueGroup);

    // --- Shattered Wooden Plaque Shards ---
    this.shardsGroup = new THREE.Group();
    this.shardsGroup.visible = false;
    this.scene.add(this.shardsGroup);

    const shardWoodMat = new THREE.MeshStandardMaterial({ color: '#6b3e22', roughness: 0.82 });
    const shardBoardMat = new THREE.MeshStandardMaterial({ color: '#e9d6ae', roughness: 0.85 });
    const shardInkMat = new THREE.MeshStandardMaterial({ color: '#241c18', roughness: 0.88 });
    const shardMats = [shardWoodMat, shardBoardMat, shardInkMat];

    for (let i = 0; i < 16; i++) {
      const w = 0.18 + (i % 4) * 0.08;
      const h = 0.09 + (i % 3) * 0.06;
      const d = 0.045;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), shardMats[i % shardMats.length]);
      mesh.castShadow = true;
      this.shardsGroup.add(mesh);
      this.shards.push({
        mesh,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
      });
    }

    // --- Green Stink Blast Cloud Particles ---
    this.stinkBurstGroup = new THREE.Group();
    this.stinkBurstGroup.visible = false;
    this.scene.add(this.stinkBurstGroup);

    const puffGeo = new THREE.SphereGeometry(0.24, 10, 10);
    for (let i = 0; i < 18; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#74d948' : '#bce848',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(puffGeo, mat);
      this.stinkBurstGroup.add(mesh);
      this.stinkBurstPuffs.push({
        mesh,
        mat,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1.5,
      });
    }

    // --- Mid-air Thrown Fragrant Flower Prop (tossed by 啡色粗腳兔 to 白色粗腳兔) ---
    this.thrownFlowerGroup = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: '#4f9c4a', roughness: 0.72 });
    const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.22, 8), stemMat);
    stemMesh.position.y = -0.1;
    this.thrownFlowerGroup.add(stemMesh);

    const centerMat = new THREE.MeshStandardMaterial({
      color: '#ffd94a',
      emissive: '#6e4e00',
      emissiveIntensity: 0.28,
      roughness: 0.45,
    });
    const centerMesh = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), centerMat);
    this.thrownFlowerGroup.add(centerMesh);

    const flowerPetalMat = new THREE.MeshStandardMaterial({
      color: '#ff7da8',
      emissive: '#ff7da8',
      emissiveIntensity: 0.16,
      roughness: 0.55,
    });
    const flowerPetalGeo = new THREE.SphereGeometry(0.058, 8, 8);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const pMesh = new THREE.Mesh(flowerPetalGeo, flowerPetalMat);
      pMesh.position.set(Math.cos(ang) * 0.088, 0.01, Math.sin(ang) * 0.088);
      pMesh.scale.set(1.0, 0.55, 1.0);
      this.thrownFlowerGroup.add(pMesh);
    }
    this.thrownFlowerGroup.scale.setScalar(1.35);
    this.thrownFlowerGroup.visible = false;
    this.scene.add(this.thrownFlowerGroup);

    // --- Medical Stretcher (擔架) for 大B & 大B 2號 to carry KO'd 巨B off the ring ---
    this.stretcherGroup = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: '#c9a06a', roughness: 0.65 });
    const gripMat = new THREE.MeshStandardMaterial({ color: '#2b2f38', roughness: 0.78 });
    const canvasBedMat = new THREE.MeshStandardMaterial({ color: '#f5f2e8', roughness: 0.85 });
    const crossMat = new THREE.MeshStandardMaterial({ color: '#d93838', roughness: 0.55 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.82 });

    // Two extra-long side poles (along local Z, total length 4.6) with front & back handles
    for (const sx of [-0.58, 0.58]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 4.6, 10), poleMat);
      pole.rotation.x = Math.PI / 2;
      pole.position.set(sx, 0, 0);
      pole.castShadow = true;
      this.stretcherGroup.add(pole);

      for (const sz of [-2.14, 2.14]) {
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.3, 10), gripMat);
        grip.rotation.x = Math.PI / 2;
        grip.position.set(sx, 0, sz);
        this.stretcherGroup.add(grip);
      }
    }
    // Cross-braces under the canvas
    for (const sz of [-1.32, 1.32]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.046, 0.058), poleMat);
      brace.position.set(0, -0.04, sz);
      this.stretcherGroup.add(brace);
    }
    // Extra-long stretcher canvas bed (3.2 long) so giant 巨B has plenty of spare room at head & feet
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 3.2), canvasBedMat);
    bed.castShadow = true;
    bed.receiveShadow = true;
    this.stretcherGroup.add(bed);

    // Red medical cross emblem on the bed & underside
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.058, 0.13), crossMat);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.058, 0.44), crossMat);
    crossH.position.set(0, 0, 0.15);
    crossV.position.set(0, 0, 0.15);
    this.stretcherGroup.add(crossH, crossV);

    // Soft white pillow at the head end (-Z) with generous spare margin behind it
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.32), pillowMat);
    pillow.position.set(0, 0.068, -1.14);
    pillow.castShadow = true;
    this.stretcherGroup.add(pillow);

    this.stretcherGroup.visible = false;
    this.scene.add(this.stretcherGroup);

    // --- Fragrant Nose-Flower Sparkle Petals ---
    this.petalGroup = new THREE.Group();
    this.petalGroup.visible = false;
    this.scene.add(this.petalGroup);

    const petalGeo = new THREE.SphereGeometry(0.055, 7, 7);
    const petalColors = ['#ff85a8', '#ffd25a', '#ff9ec2', '#fff1a8'];
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: petalColors[i % petalColors.length],
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(petalGeo, mat);
      mesh.scale.set(1.2, 0.5, 1.0);
      this.petalGroup.add(mesh);
      this.petals.push({
        mesh,
        mat,
        phase: i / 12,
        angle: (i / 12) * Math.PI * 2,
      });
    }
  }

  public isActive(): boolean {
    return this.active;
  }

  public isActiveFor(actor: RabbitActor): boolean {
    return this.active && actor.isInDojoRaidEvent;
  }

  public getCurrentBeat(): DojoRaidBeatId {
    return BEAT_ORDER[Math.min(this.beatIndex, BEAT_ORDER.length - 1)];
  }

  public getDialogueState(): {
    speaker: DojoRaidSpeaker;
    text: string;
    fullText: string;
    isComplete: boolean;
    beatIndex: number;
    totalBeats: number;
  } {
    const lines = t().dojoRaid.storyLines;
    const idx = Math.min(this.beatIndex, Math.max(0, lines.length - 1));
    const line = lines[idx];
    return {
      speaker: line ? line.speaker : 'narrator',
      text: this.fullDialogueText.slice(0, this.revealedChars),
      fullText: this.fullDialogueText,
      isComplete: this.revealedChars >= this.fullDialogueText.length,
      beatIndex: this.beatIndex,
      totalBeats: BEAT_ORDER.length,
    };
  }

  /** Exposes Black Dog & White Dog dialogue clouds so the bottom-left Dialogue Log can record them live. */
  public getDogDialogueClouds(): Array<{
    id: string;
    name: string;
    furColor: string;
    shirtColor: string;
    cloud: StinkyDogDoll['dialogueCloud'];
    visible: boolean;
  }> {
    const names = t().dojoRaid.speakerNames;
    return [
      {
        id: 'stinkyBlackDog',
        name: names.blackDog,
        furColor: '#1f2128',
        shirtColor: '#387ab8',
        cloud: this.blackDog.dialogueCloud,
        visible: this.blackDog.root.visible,
      },
      {
        id: 'stinkyWhiteDog',
        name: names.whiteDog,
        furColor: '#f3f0e8',
        shirtColor: '#a81c2b',
        cloud: this.whiteDog.dialogueCloud,
        visible: this.whiteDog.root.visible,
      },
    ];
  }

  /** Starts the full "有人踢館" cinematic story event! */
  public start(
    prepareActors?: () => void
  ): void {
    if (this.active) return;
    if (prepareActors) prepareActors();

    this.active = true;
    this.beatIndex = 0;
    this.beatTimer = 0;
    this.totalTimer = 0;
    this.cameraShake = 0;
    this.plaqueShattered = false;
    this.triggeredStinkBlast = false;
    this.triggeredCarryOut = false;
    this.triggeredPlaqueSmash = false;
    this.triggeredFlowerCatch = false;
    this.triggeredClash1 = false;
    this.triggeredClash2 = false;
    this.triggeredFinalImpact = false;
    this.barnabyCarryProgress = 0;

    this.spectators.length = 0;
    this.ringJumpOuts.clear();
    this.stuckTrackers.clear();

    // Release ALL rabbits from their current activities and assign them to the event!
    const rc = this.ringCenter;
    let specIdx = 0;
    const spectatorRabbits: RabbitActor[] = [];

    for (const r of this.rabbits) {
      // Skip non-hero rabbits currently parented inside a vehicle / Ferris wheel so they don't glitch or freeze
      const isKeyActor =
        r === this.barnaby ||
        r === this.sleepyTraitor ||
        r === this.bigB ||
        r === this.bigB2 ||
        r === this.thickFootHero ||
        r === this.thickFootTwin;
      if (!isKeyActor && (r.doll.root.parent !== this.scene || r.isNpcDriving || r.isNpcBiking || r.isOnBus || r.isOnOutdoorRide)) {
        continue;
      }

      cancelNpcBbq(r);
      cancelNpcPark(r);
      cancelNpcPond(r);
      cancelNpcMulledWine(r);
      cancelNpcClothingStall(r);
      if (r.interactionMode !== 'none' || r.inRingMatch) {
        clearInteraction(r);
      }
      r.inRingMatch = false;
      r.ringState = 'none';
      r.knockedDownTimer = 0;
      r.pushTimer = 0;
      r.dizzy = 0;
      r.talkingToPlayer = false;
      r.giftingWithPlayer = false;
      r.giftReactionTimer = 0;
      r.giftReactionHopTimer = 0;
      r.photoPoseActive = false;
      r.isInDojoRaidEvent = true;
      r.velocity.set(0, 0, 0);
      r.doll.setNoseFlowerVisible(false);
      // Position dialogue clouds beside each character during the movie so close-up cameras never crop them!
      r.dialogueCloud.setSideMode(r === this.sleepyTraitor ? 'right' : 'left');

      // If this rabbit was already standing ON the boxing ring when the movie started, make it jump down off the ring!
      if (r !== this.sleepyTraitor) {
        const pos = r.doll.root.position;
        const dx = pos.x - rc.x;
        const dz = pos.z - rc.z;
        if (Math.abs(dx) < 5.25 && Math.abs(dz) < 5.25) {
          // Pick nearest open side (East, North, or South — avoiding the West championship terrace)
          const dEast = 5.25 - dx;
          const dNorth = dz + 5.25;
          const dSouth = 5.25 - dz;
          let endX = pos.x;
          let endZ = pos.z;
          if (dEast <= dNorth && dEast <= dSouth) {
            endX = rc.x + 5.9;
            endZ = THREE.MathUtils.clamp(pos.z, rc.z - 4.5, rc.z + 4.5);
          } else if (dNorth <= dSouth) {
            endX = THREE.MathUtils.clamp(pos.x, rc.x - 4.2, rc.x + 4.8);
            endZ = rc.z - 5.9;
          } else {
            endX = THREE.MathUtils.clamp(pos.x, rc.x - 4.2, rc.x + 4.8);
            endZ = rc.z + 5.9;
          }
          this.ringJumpOuts.set(r, {
            startX: pos.x,
            startY: Math.max(pos.y, rc.y),
            startZ: pos.z,
            endX,
            endY: getTerrainHeight(endX, endZ),
            endZ,
            t: 0,
            dur: 0.72,
          });
        }
      }

      if (
        r !== this.barnaby &&
        r !== this.sleepyTraitor &&
        r !== this.bigB &&
        r !== this.bigB2 &&
        r !== this.thickFootHero &&
        r !== this.thickFootTwin
      ) {
        spectatorRabbits.push(r);
      }
    }

    // Place ALL spectators strictly on the East side (+X), directly opposite the West championship terrace,
    // arranged in neat staggered rows so they never block the South (+Z) cinematic camera sightline!
    const rows = 3;
    const perRow = Math.max(1, Math.ceil(spectatorRabbits.length / rows));
    for (const r of spectatorRabbits) {
      const row = Math.floor(specIdx / perRow);
      const col = specIdx % perRow;
      const rowCount = Math.min(perRow, spectatorRabbits.length - row * perRow);
      const colFrac = rowCount <= 1 ? 0.5 : col / (rowCount - 1);

      // Opposite side of the championship terrace (+X): 3 neat staggered rows facing West (-X)
      const tx = rc.x + 6.35 + row * 1.25 + (col % 2) * 0.22;
      const tz = rc.z + (colFrac - 0.5) * (8.4 + row * 1.2) - 0.25;
      const ty = getTerrainHeight(tx, tz);

      // Keep every village rabbit at its own live position so they naturally walk over to the ring!
      this.spectators.push({
        actor: r,
        targetPos: new THREE.Vector3(tx, ty, tz),
        hopPhase: specIdx * 0.7,
        cheerCooldown: 0.6 + (specIdx % 5) * 0.55,
      });
      specIdx++;
    }

    // (All village rabbits — including 巨B, 大B, 大B 2號, and the two Thick-Foot rabbits —
    // walk over naturally from their current positions instead of teleporting!)

    // Spawn 訓覺兔 (Traitor) & the two Stinky-Foot Sect dogs on the ground BELOW the West terrace stairs!
    const st = this.stageTopCenter;
    const groundApproachY = getTerrainHeight(st.x - 6.2, st.z);
    if (this.sleepyTraitor) {
      this.sleepyTraitor.doll.root.position.set(st.x - 6.2, groundApproachY, st.z);
      this.sleepyTraitor.doll.root.rotation.y = Math.PI / 2;
    }
    this.blackDog.root.position.set(st.x - 7.0, getTerrainHeight(st.x - 7.0, st.z - 0.35), st.z - 0.35);
    this.blackDog.root.rotation.set(0, Math.PI / 2, 0);
    this.blackDog.root.visible = true;
    this.blackDog.dialogueCloud.setSideMode('right');

    this.whiteDog.root.position.set(st.x - 7.8, getTerrainHeight(st.x - 7.8, st.z + 0.35), st.z + 0.35);
    this.whiteDog.root.rotation.set(0, Math.PI / 2, 0);
    this.whiteDog.root.visible = true;
    this.whiteDog.dialogueCloud.setSideMode('right');

    this.plaqueGroup.visible = true;
    this.shardsGroup.visible = false;
    this.stinkBurstGroup.visible = false;
    this.thrownFlowerGroup.visible = false;
    this.stretcherGroup.visible = false;
    this.petalGroup.visible = false;

    this.enterBeat(0);
  }

  /** Advances typewriter or moves to the next story beat (finishes after the last beat). */
  public advance(): boolean {
    if (!this.active) return false;
    if (this.revealedChars < this.fullDialogueText.length) {
      this.revealedChars = this.fullDialogueText.length;
      return true;
    }
    if (this.beatIndex + 1 < BEAT_ORDER.length) {
      this.enterBeat(this.beatIndex + 1);
      return true;
    }
    this.stop();
    return false;
  }

  /** Cleanly finishes or skips the event and restores all villagers. */
  public stop(): void {
    if (!this.active) return;
    this.active = false;
    this.onStoryEnd?.();
    this.blackDog.root.visible = false;
    this.whiteDog.root.visible = false;
    this.plaqueGroup.visible = false;
    this.shardsGroup.visible = false;
    this.stinkBurstGroup.visible = false;
    this.thrownFlowerGroup.visible = false;
    this.stretcherGroup.visible = false;
    this.petalGroup.visible = false;

    this.blackDog.dialogueCloud.setSideMode('top');
    this.whiteDog.dialogueCloud.setSideMode('top');

    for (const r of this.rabbits) {
      r.isInDojoRaidEvent = false;
      r.knockedDownTimer = 0;
      r.dizzy = 0;
      r.doll.setNoseFlowerVisible(false);
      r.dialogueCloud.setSideMode('top');
      // Ensure anyone inside the ring steps safely down onto ground beside the ring
      const dx = r.doll.root.position.x - this.ringCenter.x;
      const dz = r.doll.root.position.z - this.ringCenter.z;
      if (Math.abs(dx) < 5.15 && Math.abs(dz) < 5.15) {
        const outX = this.ringCenter.x + 6.2 + (Math.random() - 0.5) * 1.2;
        const outZ = this.ringCenter.z + 5.2 + (Math.random() - 0.5) * 1.2;
        r.doll.root.position.set(outX, getTerrainHeight(outX, outZ), outZ);
      }
      r.pauseTimer = 0.6 + Math.random() * 1.2;
    }
    this.spectators.length = 0;
    this.ringJumpOuts.clear();
    this.stuckTrackers.clear();
  }

  private enterBeat(index: number): void {
    this.beatIndex = index;
    this.beatTimer = 0;

    const tr = t().dojoRaid;
    const line = tr.storyLines[Math.min(index, tr.storyLines.length - 1)];
    this.fullDialogueText = line ? line.text : '';
    this.revealedChars = 0;
    this.charAccum = 0;
    if (line) {
      this.onStoryLineShown?.(line.speaker, line.text);
    }

    const beat = this.getCurrentBeat();
    const rc = this.ringCenter;

    if (beat === 'arrival') {
      if (this.sleepyTraitor) {
        this.sleepyTraitor.dialogueCloud.showTemporaryLine(tr.bubbles.sleepyLead, 4.0);
      }
      this.blackDog.dialogueCloud.showTemporaryLine(tr.bubbles.blackArrival, 3.8);
      this.whiteDog.dialogueCloud.showTemporaryLine(tr.bubbles.whiteArrival, 3.6);
      if (this.thickFootTwin) {
        this.thickFootTwin.dialogueCloud.showTemporaryLine(tr.bubbles.twinAlert, 4.0);
      }
    } else if (beat === 'plaque') {
      this.onSoundCue?.('gong');
      this.whiteDog.dialogueCloud.showTemporaryLine(tr.bubbles.whitePlaque, 4.0);
    } else if (beat === 'blackDogEnter') {
      this.onSoundCue?.('whoosh');
      this.blackDog.dialogueCloud.showTemporaryLine(tr.bubbles.blackTaunt, 4.0);
    } else if (beat === 'barnabyStepUp') {
      if (this.barnaby) {
        this.barnaby.dialogueCloud.showTemporaryLine(tr.bubbles.barnabyBrave, 4.0);
      }
    } else if (beat === 'barnabyStinkKO') {
      this.triggeredStinkBlast = false;
      this.triggeredCarryOut = false;
      this.barnabyCarryProgress = 0;
      this.blackDog.dialogueCloud.showTemporaryLine(tr.bubbles.blackStinkAttack, 3.8);
    } else if (beat === 'thickFootEnter') {
      if (this.thickFootHero) {
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroEnter, 4.2);
      }
      if (this.thickFootTwin) {
        this.thickFootTwin.dialogueCloud.showTemporaryLine(tr.bubbles.twinCheer, 3.8);
      }
    } else if (beat === 'heroStruggle') {
      this.triggeredStinkBlast = false;
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(false);
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroStruggle, 4.2);
      }
      this.thrownFlowerGroup.visible = false;
      this.petalGroup.visible = false;
    } else if (beat === 'noseFlower') {
      this.triggeredFlowerCatch = false;
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(false);
      }
      if (this.thickFootTwin) {
        this.thickFootTwin.dialogueCloud.showTemporaryLine(tr.bubbles.twinTossFlower, 4.2);
      }
      this.thrownFlowerGroup.visible = false;
      this.petalGroup.visible = false;
    } else if (beat === 'flowerScold') {
      this.triggeredClash1 = false;
      this.thrownFlowerGroup.visible = false;
      this.blackDog.root.rotation.set(0, yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z), 0);
      this.blackDog.root.visible = true;
      this.blackDog.dialogueCloud.showTemporaryLine(tr.bubbles.blackFlowerScold, 4.2);
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(true);
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroKiai1, 2.2);
      }
      this.petalGroup.visible = true;
    } else if (beat === 'finalClash') {
      this.triggeredClash1 = false;
      this.triggeredClash2 = false;
      this.thrownFlowerGroup.visible = false;
      this.blackDog.root.rotation.set(0, yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z), 0);
      this.blackDog.root.visible = true;
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(true);
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroKiai2, 1.4);
      }
      this.petalGroup.visible = true;
    } else if (beat === 'finalKO') {
      this.onSoundCue?.('whoosh');
      this.triggeredFinalImpact = false;
      this.thrownFlowerGroup.visible = false;
      this.blackDog.root.rotation.set(0, yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z), 0);
      this.blackDog.root.visible = true;
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(true);
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroFinish, 3.8);
      }
      this.petalGroup.visible = true;
    } else if (beat === 'smashPlaque') {
      this.onSoundCue?.('whoosh');
      this.triggeredPlaqueSmash = false;
      // Black Dog has already been kicked out of the city!
      this.blackDog.root.visible = false;
      this.thrownFlowerGroup.visible = false;
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(true);
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroSmash, 3.8);
      }
      this.petalGroup.visible = true;
    } else if (beat === 'victory') {
      this.onSoundCue?.('victoryCheer');
      this.thrownFlowerGroup.visible = false;
      this.blackDog.root.visible = false;
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(true);
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroVictory, 4.6);
      }
      if (this.sleepyTraitor) {
        this.sleepyTraitor.dialogueCloud.showTemporaryLine(tr.bubbles.sleepyFlee, 3.8);
      }
      this.whiteDog.dialogueCloud.showTemporaryLine(tr.bubbles.whiteFlee, 4.2);
      // Keep both White Dog and traitor Sleepy Bunny right on TOP of the terrace so they start fleeing from the stage!
      this.whiteDog.root.position.set(
        this.stageTopCenter.x - 0.3,
        this.stageTopCenter.y,
        this.stageTopCenter.z + 1.25
      );
      if (this.sleepyTraitor) {
        this.sleepyTraitor.doll.root.position.set(
          this.stageTopCenter.x + 0.2,
          this.stageTopCenter.y,
          this.stageTopCenter.z - 1.25
        );
      }
    }
  }

  private triggerStinkBlast(targetActor?: RabbitActor | null, showBarnabyBubble = true): void {
    this.triggeredStinkBlast = true;
    this.cameraShake = 0.2;
    this.stinkBurstGroup.visible = true;

    const origin = this.blackDog.root.position;
    const target = targetActor ? targetActor.doll.root.position : this.ringCenter;
    const dir = new THREE.Vector3().subVectors(target, origin);
    dir.y = 0;
    if (dir.lengthSq() < 0.01) dir.set(1, 0, 0);
    dir.normalize();

    for (let i = 0; i < this.stinkBurstPuffs.length; i++) {
      const p = this.stinkBurstPuffs[i];
      p.mesh.position.set(
        origin.x + dir.x * 0.4 + (Math.random() - 0.5) * 0.35,
        origin.y + 0.35 + Math.random() * 0.35,
        origin.z + dir.z * 0.4 + (Math.random() - 0.5) * 0.35
      );
      const speed = 2.6 + Math.random() * 2.0;
      p.vel.set(
        dir.x * speed + (Math.random() - 0.5) * 1.2,
        0.45 + Math.random() * 1.0,
        dir.z * speed + (Math.random() - 0.5) * 1.2
      );
      p.life = 0;
      p.maxLife = 1.2 + Math.random() * 0.7;
      p.mat.opacity = 0.78;
    }

    if (showBarnabyBubble && this.barnaby) {
      this.barnaby.dialogueCloud.showTemporaryLine(t().dojoRaid.bubbles.barnabyKO, 4.4);
    }
    this.onSoundCue?.('stinkBlast');
  }

  private triggerPlaqueSmash(): void {
    this.triggeredPlaqueSmash = true;
    this.plaqueShattered = true;
    this.plaqueGroup.visible = false;
    this.shardsGroup.visible = true;
    this.cameraShake = 0.42;
    this.onImpactFlash();
    this.onSoundCue?.('woodSmash');

    const plaqueWorldPos = new THREE.Vector3();
    this.whiteDog.plaqueAnchor.getWorldPosition(plaqueWorldPos);

    for (let i = 0; i < this.shards.length; i++) {
      const s = this.shards[i];
      s.mesh.position.copy(plaqueWorldPos);
      s.mesh.position.x += (Math.random() - 0.5) * 0.25;
      s.mesh.position.y += (Math.random() - 0.5) * 0.95;
      s.mesh.position.z += (Math.random() - 0.5) * 0.45;
      const angle = (i / this.shards.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const speed = 2.4 + Math.random() * 3.2;
      s.vel.set(Math.cos(angle) * speed - 1.2, 2.8 + Math.random() * 3.0, Math.sin(angle) * speed);
      s.rotVel.set(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14
      );
    }

    this.whiteDog.dialogueCloud.showTemporaryLine(t().dojoRaid.bubbles.whiteShocked, 4.0);
  }

  private triggerFinalImpact(): void {
    this.triggeredFinalImpact = true;
    this.cameraShake = 0.48;
    this.onImpactFlash();
    this.onSoundCue?.('heavyKO');
    this.blackDog.dialogueCloud.showTemporaryLine(t().dojoRaid.bubbles.blackKO, 4.2);
  }

  /** Updates the movie choreography, dogs, VFX, typewriter, and returns the cinematic camera directive. */
  public update(dt: number, elapsed: number): DojoRaidCameraDirective | null {
    if (!this.active) return null;

    this.beatTimer += dt;
    this.totalTimer += dt;
    this.cameraShake = Math.max(0, this.cameraShake - dt * 1.5);

    // Advance typewriter reveal (~34 chars/sec)
    if (this.revealedChars < this.fullDialogueText.length) {
      this.charAccum += dt * 34;
      this.revealedChars = Math.min(this.fullDialogueText.length, Math.floor(this.charAccum));
    }

    const beat = this.getCurrentBeat();
    const rc = this.ringCenter;

    // --- 1. UPDATE BLACK DOG & WHITE DOG CHOREOGRAPHY ---
    let blackPose: StinkyDogPose = 'idle';
    let whitePose: StinkyDogPose = this.plaqueShattered ? 'idle' : 'holdPlaque';
    let blackStink = 0;

    // Target spots on the West championship terrace & inside the boxing ring
    const st = this.stageTopCenter;
    const blackStageX = st.x + 0.65;
    const blackStageZ = st.z - 1.25;
    const whiteStageX = st.x + 0.45;
    const whiteStageZ = st.z + 1.25;
    const blackRingSpotX = rc.x - 2.2;
    const blackRingSpotZ = rc.z - 0.15;

    if (beat === 'arrival') {
      // Traitor Sleepy Bunny leads Black Dog & White Dog slowly up from the ground below the West stairs onto the stage!
      const blackProgress = (this.beatTimer - 0.65) / 3.6;
      const whiteProgress = (this.beatTimer - 1.3) / 3.6;

      this.positionOnStageClimb(
        this.blackDog.root,
        blackProgress,
        st.x - 7.0,
        st.z - 0.35,
        blackStageX,
        blackStageZ,
        dt
      );
      this.positionOnStageClimb(
        this.whiteDog.root,
        whiteProgress,
        st.x - 7.8,
        st.z + 0.35,
        whiteStageX,
        whiteStageZ,
        dt
      );

      blackPose = blackProgress < 1 ? 'walk' : 'taunt';
      whitePose = whiteProgress < 1 ? 'walk' : 'holdPlaque';
      blackStink = blackProgress < 1 ? 0.25 : 0.6;
    } else if (beat === 'plaque') {
      // White Dog holds the vertical "兔村病夫" plaque at its side on the championship terrace while Black Dog taunts beside it!
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      this.whiteDog.root.rotation.y = lerpAngle(
        this.whiteDog.root.rotation.y,
        yawToward(this.whiteDog.root.position, rc.x + 1.5, rc.z + 0.2),
        1 - Math.exp(-8 * dt)
      );
      whitePose = 'holdPlaque';

      this.blackDog.root.position.set(blackStageX, st.y, blackStageZ);
      this.blackDog.root.rotation.y = lerpAngle(
        this.blackDog.root.rotation.y,
        yawToward(this.blackDog.root.position, rc.x, rc.z),
        1 - Math.exp(-8 * dt)
      );
      blackPose = 'taunt';
      blackStink = 0.7;
    } else if (beat === 'blackDogEnter') {
      // Black Dog speaks from the championship terrace, then leaps dramatically down into the ring!
      const p = Math.min(1, Math.max(0, (this.beatTimer - 0.25) / 0.85));
      this.blackDog.root.position.set(
        THREE.MathUtils.lerp(blackStageX, blackRingSpotX, p),
        THREE.MathUtils.lerp(st.y, rc.y, p) + Math.sin(p * Math.PI) * 1.15,
        THREE.MathUtils.lerp(blackStageZ, blackRingSpotZ, p)
      );
      this.blackDog.root.rotation.y = lerpAngle(
        this.blackDog.root.rotation.y,
        yawToward(this.blackDog.root.position, rc.x + 1.2, rc.z),
        1 - Math.exp(-10 * dt)
      );
      blackPose = p > 0 && p < 1 ? 'stinkyKick' : 'taunt';
      blackStink = 1.0;

      // White Dog stays up high on the championship terrace holding the plaque!
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      whitePose = 'holdPlaque';
    } else if (beat === 'barnabyStepUp') {
      this.blackDog.root.position.set(blackRingSpotX, rc.y, blackRingSpotZ);
      this.blackDog.root.rotation.y = yawToward(this.blackDog.root.position, rc.x + 0.9, rc.z);
      blackPose = 'taunt';
      blackStink = 0.95;
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      whitePose = 'holdPlaque';
    } else if (beat === 'barnabyStinkKO') {
      // Black Dog hasn't even hit 巨B — just cockily taunts as a thick green stink cloud knocks 巨B out!
      this.blackDog.root.position.set(blackRingSpotX, rc.y, blackRingSpotZ);
      this.blackDog.root.rotation.y = yawToward(this.blackDog.root.position, rc.x + 0.9, rc.z);
      blackPose = 'taunt';
      blackStink = 1.65;
      if (!this.triggeredStinkBlast && this.beatTimer >= 0.22) {
        this.triggerStinkBlast(this.barnaby, true);
      }
      if (!this.triggeredCarryOut && this.beatTimer >= 1.25) {
        this.triggeredCarryOut = true;
        if (this.bigB) {
          this.bigB.dialogueCloud.showTemporaryLine(t().dojoRaid.bubbles.bigBCarry, 4.0);
        }
        if (this.bigB2) {
          this.bigB2.dialogueCloud.showTemporaryLine(t().dojoRaid.bubbles.bigB2Carry, 4.0);
        }
      }
      if (this.beatTimer >= 1.75) {
        this.barnabyCarryProgress = Math.min(1, this.barnabyCarryProgress + dt * 0.065);
      }
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      whitePose = 'holdPlaque';
    } else if (beat === 'thickFootEnter') {
      this.blackDog.root.position.set(blackRingSpotX, rc.y, blackRingSpotZ);
      this.blackDog.root.rotation.y = yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z);
      blackPose = 'taunt';
      blackStink = 0.7;
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      whitePose = 'holdPlaque';
    } else if (beat === 'heroStruggle') {
      // Black Dog overwhelms 白色粗腳兔 with heavy stinky-foot clouds while White Dog still holds the plaque!
      this.blackDog.root.position.set(blackRingSpotX, rc.y, blackRingSpotZ);
      this.blackDog.root.rotation.y = yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z);
      blackPose = this.beatTimer < 1.25 ? 'stinkyKick' : 'taunt';
      blackStink = 1.6;
      if (!this.triggeredStinkBlast && this.beatTimer >= 0.45) {
        this.triggerStinkBlast(this.thickFootHero, false);
      }
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      whitePose = 'holdPlaque';
    } else if (beat === 'noseFlower') {
      // 啡色粗腳兔 tosses a fragrant flower to 白色粗腳兔 so he can plug his nose and focus!
      this.blackDog.root.position.set(blackRingSpotX, rc.y, blackRingSpotZ);
      this.blackDog.root.rotation.y = yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z);
      blackPose = this.beatTimer > 1.25 && this.beatTimer < 2.25 ? 'stinkyKick' : 'taunt';
      blackStink = 1.25;
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      whitePose = 'holdPlaque';

      // Parabolic mid-air flower toss from 啡色粗腳兔 to 白色粗腳兔's nose
      const tossStart = 0.22;
      const tossEnd = 1.05;
      if (this.beatTimer >= tossStart && this.beatTimer < tossEnd && this.thickFootTwin && this.thickFootHero) {
        const u = (this.beatTimer - tossStart) / (tossEnd - tossStart);
        const twinPos = this.thickFootTwin.doll.root.position;
        const heroPos = this.thickFootHero.doll.root.position;
        this.thrownFlowerGroup.visible = true;
        this.thrownFlowerGroup.position.set(
          THREE.MathUtils.lerp(twinPos.x, heroPos.x, u),
          THREE.MathUtils.lerp(twinPos.y + 0.9, heroPos.y + 1.08, u) + Math.sin(u * Math.PI) * 1.45,
          THREE.MathUtils.lerp(twinPos.z, heroPos.z, u)
        );
        this.thrownFlowerGroup.rotation.set(u * Math.PI * 3.5, u * Math.PI * 4.5, u * Math.PI * 2.0);
      } else if (this.beatTimer >= tossEnd && !this.triggeredFlowerCatch) {
        this.triggeredFlowerCatch = true;
        this.thrownFlowerGroup.visible = false;
        if (this.thickFootHero) {
          this.thickFootHero.doll.setNoseFlowerVisible(true);
          this.thickFootHero.dialogueCloud.showTemporaryLine(t().dojoRaid.bubbles.heroFlower, 4.2);
        }
        this.petalGroup.visible = true;
      }
    } else if (beat === 'flowerScold') {
      // Black Dog scolds "隨處採摘野生花卉，可恥！" while trading fierce even blows with 兔真!
      if (!this.triggeredClash1 && this.beatTimer >= 0.75) {
        this.triggeredClash1 = true;
        this.cameraShake = 0.14;
        this.onSoundCue?.('whoosh');
        this.onSoundCue?.('punch');
      }
      const swing = Math.sin(this.beatTimer * 5.2);
      this.blackDog.root.position.set(blackRingSpotX + Math.max(0, swing) * 0.75, rc.y, blackRingSpotZ);
      this.blackDog.root.rotation.set(0, yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z), 0);
      blackPose = swing > -0.15 ? 'stinkyKick' : 'taunt';
      blackStink = 1.1;
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      whitePose = 'holdPlaque';
    } else if (beat === 'finalClash') {
      // Now 兔真 takes the upper hand (佔上風), driving Black Dog onto the back foot!
      if (!this.triggeredClash1 && this.beatTimer >= 0.65) {
        this.triggeredClash1 = true;
        this.cameraShake = 0.18;
        this.onSoundCue?.('punch');
        if (this.thickFootHero) {
          this.thickFootHero.dialogueCloud.showTemporaryLine(t().dojoRaid.bubbles.heroKiai3, 1.5);
        }
      }
      if (!this.triggeredClash2 && this.beatTimer >= 1.15) {
        this.triggeredClash2 = true;
        this.cameraShake = 0.22;
        this.onSoundCue?.('punch');
        // Black Dog panics when driven onto the back foot and yells the dance-studio line!
        this.blackDog.dialogueCloud.showTemporaryLine(t().dojoRaid.bubbles.sleepyDanceStudio, 4.0);
      }

      if (this.beatTimer < 0.75) {
        const u = this.beatTimer / 0.75;
        this.blackDog.root.position.set(blackRingSpotX - u * 0.15, rc.y, blackRingSpotZ);
        this.blackDog.root.rotation.set(0, yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z), 0);
        blackPose = u < 0.45 ? 'stinkyKick' : 'shocked';
        blackStink = 0.85;
      } else {
        const push = Math.min(1, (this.beatTimer - 0.75) / 0.65);
        this.blackDog.root.position.set(blackRingSpotX - 0.15 - push * 0.25, rc.y, blackRingSpotZ);
        this.blackDog.root.rotation.set(0, yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z), 0);
        blackPose = 'shocked';
        blackStink = 0.6;
      }
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      whitePose = 'holdPlaque';
    } else if (beat === 'finalKO') {
      // Finishing soaring flying kick launching Black Dog high & far out of the city!
      if (!this.triggeredFinalImpact && this.beatTimer >= 0.45) {
        this.triggerFinalImpact();
      }

      if (this.triggeredFinalImpact) {
        const fly = (this.beatTimer - 0.45) / 1.65;
        if (fly < 1) {
          const bx = THREE.MathUtils.lerp(blackRingSpotX - 0.25, rc.x - 38.0, fly);
          const bz = THREE.MathUtils.lerp(blackRingSpotZ, rc.z - 16.0, fly);
          const by = rc.y + Math.sin(fly * Math.PI * 0.85) * 14.5 + fly * 5.0;
          this.blackDog.root.position.set(bx, by, bz);
          this.blackDog.root.rotation.set(fly * Math.PI * 5, fly * Math.PI * 3, fly * Math.PI * 7);
          blackPose = 'knockedDown';
          blackStink = 0.0;
        } else {
          this.blackDog.root.visible = false;
          blackPose = 'knockedDown';
          blackStink = 0.0;
        }
      } else {
        this.blackDog.root.position.set(blackRingSpotX - 0.25, rc.y, blackRingSpotZ);
        this.blackDog.root.rotation.set(0, yawToward(this.blackDog.root.position, rc.x + 1.0, rc.z), 0);
        blackPose = 'shocked';
        blackStink = 0.5;
      }
      this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
      whitePose = this.triggeredFinalImpact ? 'shocked' : 'holdPlaque';
    } else if (beat === 'smashPlaque') {
      // After defeating Black Dog, 白色粗腳兔 flying-kicks & shatters White Dog's "兔村病夫" plaque!
      this.blackDog.root.visible = false;
      blackStink = 0;

      if (!this.triggeredPlaqueSmash && this.beatTimer >= 0.55) {
        this.triggerPlaqueSmash();
      }
      if (this.plaqueShattered) {
        // White Dog stumbles backward on the championship terrace in shock!
        const recoil = Math.min(1, (this.beatTimer - 0.55) / 0.5);
        this.whiteDog.root.position.set(whiteStageX - recoil * 0.75, st.y, whiteStageZ);
        whitePose = 'shocked';
      } else {
        this.whiteDog.root.position.set(whiteStageX, st.y, whiteStageZ);
        whitePose = 'holdPlaque';
      }
    } else if (beat === 'victory') {
      // Black Dog was already kicked out of the city; White Dog panics on stage,
      // runs down the West staircase first, then sprints out of town and vanishes!
      this.blackDog.root.visible = false;
      if (this.beatTimer < 0.75) {
        this.whiteDog.root.position.set(st.x - 0.3, st.y, st.z + 1.25);
        whitePose = 'shocked';
      } else if (this.beatTimer < 1.95) {
        const u = (this.beatTimer - 0.75) / 1.2;
        this.positionOnStageDescend(this.whiteDog.root, u, st.x - 0.3, st.z + 1.25, dt);
        whitePose = 'flee';
      } else {
        if (this.whiteDog.root.visible) {
          const whiteGone = this.stepDogToward(this.whiteDog, rc.x - 32.0, rc.z - 6.0, dt, 4.6);
          if (whiteGone) this.whiteDog.root.visible = false;
        }
        whitePose = 'flee';
      }
      blackPose = 'flee';
      blackStink = 0;
    }

    this.blackDog.update({ dt, elapsed, pose: blackPose, moveSpeed: 2.2, stinkIntensity: blackStink });
    this.whiteDog.update({ dt, elapsed, pose: whitePose, moveSpeed: 2.1, stinkIntensity: 0 });

    // --- 2. UPDATE SHATTERED PLAQUE SHARDS PHYSICS ---
    if (this.shardsGroup.visible) {
      for (const s of this.shards) {
        const groundY = getTerrainHeight(s.mesh.position.x, s.mesh.position.z) + 0.05;
        if (s.mesh.position.y > groundY || s.vel.y > 0) {
          s.vel.y -= 16 * dt;
          s.mesh.position.addScaledVector(s.vel, dt);
          s.mesh.rotation.x += s.rotVel.x * dt;
          s.mesh.rotation.y += s.rotVel.y * dt;
          s.mesh.rotation.z += s.rotVel.z * dt;
          if (s.mesh.position.y <= groundY) {
            s.mesh.position.y = groundY;
            s.vel.y *= -0.28;
            s.vel.x *= 0.55;
            s.vel.z *= 0.55;
            s.rotVel.multiplyScalar(0.45);
          }
        }
      }
    }

    // --- 3. UPDATE STINK BLAST PARTICLES ---
    if (this.stinkBurstGroup.visible) {
      let anyAlive = false;
      for (const p of this.stinkBurstPuffs) {
        if (p.life < p.maxLife) {
          anyAlive = true;
          p.life += dt;
          const frac = Math.min(1, p.life / p.maxLife);
          p.mesh.position.addScaledVector(p.vel, dt);
          p.vel.multiplyScalar(1 - Math.min(0.9, dt * 1.4));
          p.mesh.scale.setScalar(0.55 + frac * 1.45);
          p.mat.opacity = Math.sin(frac * Math.PI) * 0.72;
        } else {
          p.mat.opacity = 0;
        }
      }
      if (!anyAlive) this.stinkBurstGroup.visible = false;
    }

    // --- 4. UPDATE FRAGRANT FLOWER SPARKLE PETALS AROUND HERO ---
    if (this.petalGroup.visible && this.thickFootHero) {
      const hp = this.thickFootHero.doll.root.position;
      this.petalGroup.position.set(hp.x, hp.y + 1.05, hp.z);
      for (const p of this.petals) {
        p.phase = (p.phase + dt * 0.45) % 1;
        const ang = p.angle + elapsed * 1.8;
        const r = 0.42 + Math.sin(p.phase * Math.PI) * 0.35;
        p.mesh.position.set(
          Math.cos(ang) * r,
          Math.sin(p.phase * Math.PI) * 0.55 - 0.1,
          Math.sin(ang) * r
        );
        p.mesh.rotation.set(elapsed * 2.5, ang, elapsed * 1.7);
        p.mat.opacity = Math.sin(p.phase * Math.PI) * 0.9;
      }
    }

    // --- 4b. UPDATE MEDICAL STRETCHER (擔架) CARRYING 巨B FAR AWAY SOUTH (NEVER RETURNING) ---
    const ringKOX = rc.x + 2.25;
    const ringKOZ = rc.z + 0.15;
    const sidelineX = rc.x + 1.8;
    const sidelineZ = rc.z + 30.0;
    const sidelineY = getTerrainHeight(sidelineX, sidelineZ);
    const carryYaw = Math.atan2(sidelineX - ringKOX, sidelineZ - ringKOZ);

    const afterCarryStart =
      beat === 'thickFootEnter' ||
      beat === 'heroStruggle' ||
      beat === 'noseFlower' ||
      beat === 'flowerScold' ||
      beat === 'finalClash' ||
      beat === 'finalKO' ||
      beat === 'smashPlaque' ||
      beat === 'victory';

    if (afterCarryStart && this.barnabyCarryProgress < 1) {
      this.barnabyCarryProgress = Math.min(1, this.barnabyCarryProgress + dt * 0.065);
    }

    const showStretcher =
      (beat === 'barnabyStinkKO' && this.beatTimer >= 1.5) || afterCarryStart;

    this.stretcherGroup.visible = showStretcher;
    if (showStretcher) {
      const p = this.barnabyCarryProgress;
      const sx = THREE.MathUtils.lerp(ringKOX, sidelineX, p);
      const sz = THREE.MathUtils.lerp(ringKOZ, sidelineZ, p);
      const baseY = THREE.MathUtils.lerp(rc.y, sidelineY, p);
      const isCarrying =
        ((beat === 'barnabyStinkKO' && this.beatTimer >= 1.75) || afterCarryStart) && p < 0.99;
      const sy = isCarrying ? baseY + 0.56 + Math.sin(elapsed * 9) * 0.03 : baseY + 0.1;
      this.stretcherGroup.position.set(sx, sy, sz);
      this.stretcherGroup.rotation.y = carryYaw;
    }

    // --- 5. COMPUTE DRAMATIC "大場面過關" CINEMATIC CAMERA & FOV ---
    return this.computeCameraDirective(beat, elapsed);
  }

  /** Updates each village rabbit participating in the Dojo Raid event (hero, 巨B, and cheering crowd). */
  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    // If this rabbit started ON the boxing ring, let it visibly jump down off the ring first!
    const jumpOut = this.ringJumpOuts.get(actor);
    if (jumpOut) {
      jumpOut.t += dt;
      const u = Math.min(1, jumpOut.t / jumpOut.dur);
      actor.doll.root.position.set(
        THREE.MathUtils.lerp(jumpOut.startX, jumpOut.endX, u),
        THREE.MathUtils.lerp(jumpOut.startY, jumpOut.endY, u) + Math.sin(u * Math.PI) * 1.15,
        THREE.MathUtils.lerp(jumpOut.startZ, jumpOut.endZ, u)
      );
      actor.doll.root.rotation.y = yawToward(actor.doll.root.position, jumpOut.endX, jumpOut.endZ);
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 3.4,
        maxSpeed: 4.5,
        verticalVelocity: (1 - 2 * u) * 5.2,
        isGrounded: u >= 1,
        justLanded: u >= 1,
        expression: 'surprised',
      });
      if (u >= 1) {
        this.ringJumpOuts.delete(actor);
      }
      return;
    }

    const beat = this.getCurrentBeat();
    const rc = this.ringCenter;

    const st = this.stageTopCenter;
    const ringBarnabyX = rc.x + 2.0;
    const ringBarnabyZ = rc.z + 0.15;
    const ringKOX = ringBarnabyX + 0.25;
    const ringKOZ = ringBarnabyZ;
    const sidelineX = rc.x + 1.8;
    const sidelineZ = rc.z + 30.0;
    const sidelineY = getTerrainHeight(sidelineX, sidelineZ);
    const carryYaw = Math.atan2(sidelineX - ringKOX, sidelineZ - ringKOZ);
    const carryFwdX = Math.sin(carryYaw);
    const carryFwdZ = Math.cos(carryYaw);

    // --- 0. 訓覺兔 (Traitor): Leads dogs up, stands behind middle of both dogs, takes Black Dog's spot after jump! ---
    if (actor === this.sleepyTraitor) {
      let speed = 0;
      let sneaking = false;
      let expression: RabbitExpression = 'happy';

      const traitorBackX = st.x - 1.1;
      const traitorBackZ = st.z;
      const blackSpotX = st.x + 0.65;
      const blackSpotZ = st.z - 1.25;
      const deckY = st.y + 0.025;
      const sneakDeckY = st.y + 0.095;

      if (beat === 'arrival') {
        const p = this.beatTimer / 3.6;
        sneaking = p < 1;
        this.positionOnStageClimb(
          actor.doll.root,
          p,
          st.x - 6.2,
          st.z,
          traitorBackX,
          traitorBackZ,
          dt,
          sneaking ? 0.095 : 0.025
        );
        speed = p < 1 ? 1.8 : 0;
        expression = 'happy';
      } else if (beat === 'plaque') {
        // Stands right behind the middle of Black Dog & White Dog
        actor.doll.root.position.set(traitorBackX, deckY, traitorBackZ);
        actor.doll.root.rotation.y = lerpAngle(
          actor.doll.root.rotation.y,
          yawToward(actor.doll.root.position, rc.x, rc.z),
          1 - Math.exp(-8 * dt)
        );
        sneaking = false;
        expression = 'happy';
      } else if (beat === 'blackDogEnter') {
        // Waits behind middle until Black Dog leaps down (beatTimer >= 1.05), then steps into Black Dog's spot!
        const moveP = Math.min(1, Math.max(0, (this.beatTimer - 1.05) / 0.75));
        const curX = THREE.MathUtils.lerp(traitorBackX, blackSpotX, moveP);
        const curZ = THREE.MathUtils.lerp(traitorBackZ, blackSpotZ, moveP);
        sneaking = moveP > 0 && moveP < 1;
        actor.doll.root.position.set(curX, sneaking ? sneakDeckY : deckY, curZ);
        actor.doll.root.rotation.y = lerpAngle(
          actor.doll.root.rotation.y,
          moveP > 0 && moveP < 1
            ? yawToward(actor.doll.root.position, blackSpotX, blackSpotZ)
            : yawToward(actor.doll.root.position, rc.x, rc.z),
          1 - Math.exp(-8 * dt)
        );
        speed = sneaking ? 2.0 : 0;
        expression = 'happy';
      } else if (
        beat === 'barnabyStepUp' ||
        beat === 'barnabyStinkKO' ||
        beat === 'thickFootEnter' ||
        beat === 'heroStruggle' ||
        beat === 'noseFlower' ||
        beat === 'flowerScold'
      ) {
        // Stands smugly in Black Dog's vacated front spot on the terrace
        actor.doll.root.position.set(blackSpotX, deckY, blackSpotZ);
        actor.doll.root.rotation.y = lerpAngle(
          actor.doll.root.rotation.y,
          yawToward(actor.doll.root.position, rc.x, rc.z),
          1 - Math.exp(-8 * dt)
        );
        sneaking = false;
        expression = 'happy';
      } else if (beat === 'finalClash' || beat === 'finalKO' || beat === 'smashPlaque') {
        actor.doll.root.position.set(blackSpotX - 0.45, sneakDeckY, blackSpotZ);
        actor.doll.root.rotation.y = lerpAngle(
          actor.doll.root.rotation.y,
          yawToward(actor.doll.root.position, rc.x, rc.z),
          1 - Math.exp(-8 * dt)
        );
        sneaking = true;
        expression = 'surprised';
      } else if (beat === 'victory') {
        // Panics on stage, runs down the West staircase right behind White Dog, then curves South-East INTO town!
        if (this.beatTimer < 1.15) {
          actor.doll.root.position.set(st.x + 0.2, sneakDeckY, st.z - 1.25);
          speed = 0;
          sneaking = true;
          expression = 'surprised';
        } else if (this.beatTimer < 2.35) {
          const u = (this.beatTimer - 1.15) / 1.2;
          this.positionOnStageDescend(actor.doll.root, u, st.x + 0.2, st.z - 1.25, dt, 0.095);
          speed = 3.8;
          sneaking = true;
          expression = 'surprised';
        } else if (this.beatTimer < 3.65) {
          // Curve cleanly around the South side of the terrace before heading into town
          const arrived = this.stepRabbitSpot(actor, st.x + 0.5, st.z + 5.2, dt, 4.0);
          speed = arrived ? 0 : 4.0;
          sneaking = true;
          expression = 'surprised';
        } else {
          const arrived = this.stepRabbitSpot(actor, rc.x + 14.0, rc.z + 26.0, dt, 4.0);
          speed = arrived ? 0 : 4.0;
          sneaking = true;
          expression = 'surprised';
        }
      }

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed,
        maxSpeed: 4.8,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sneaking,
        expression,
      });
      return;
    }

    // --- A. 巨B (Barnaby): Steps up, holds nose & collapses from stink without being hit, carried out by 大B & 大B 2號! ---
    if (actor === this.barnaby) {
      let speed = 0;
      let kungfu: KungFuPose = 'none';
      let holdingNose = false;
      let knockedDown = false;
      let dizzy = 0;
      let expression: RabbitExpression = 'neutral';

      if (beat === 'arrival' || beat === 'plaque' || beat === 'blackDogEnter') {
        const waitX = rc.x + 6.25;
        const waitZ = rc.z + 2.0;
        const arrived = this.stepRabbitSpot(actor, waitX, waitZ, dt, 3.2);
        speed = arrived ? 0 : 3.2;
        if (arrived) {
          actor.doll.root.rotation.y = lerpAngle(
            actor.doll.root.rotation.y,
            yawToward(actor.doll.root.position, rc.x, rc.z),
            1 - Math.exp(-8 * dt)
          );
        }
        expression = 'angry';
      } else if (beat === 'barnabyStepUp') {
        // Leap heroically into the boxing ring!
        const p = Math.min(1, this.beatTimer / 0.95);
        const startX = rc.x + 6.25;
        const startZ = rc.z + 2.0;
        const startY = getTerrainHeight(startX, startZ);
        actor.doll.root.position.set(
          THREE.MathUtils.lerp(startX, ringBarnabyX, p),
          THREE.MathUtils.lerp(startY, rc.y, p) + Math.sin(p * Math.PI) * 1.25,
          THREE.MathUtils.lerp(startZ, ringBarnabyZ, p)
        );
        actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 1.35, rc.z);
        kungfu = p < 1 ? 'stance' : 'punch';
        expression = 'angry';
      } else if (beat === 'barnabyStinkKO') {
        if (this.beatTimer < 1.05) {
          // Hasn't even been hit — immediately clutches nose & staggers from the stink!
          const stagger = Math.min(1, Math.max(0, (this.beatTimer - 0.25) / 0.8));
          actor.doll.root.position.set(ringBarnabyX + stagger * 0.25, rc.y, ringBarnabyZ);
          actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 1.35, rc.z);
          holdingNose = true;
          dizzy = 0.75;
          expression = 'surprised';
        } else if (this.beatTimer < 1.75) {
          // Flops down knocked out purely by the stink (stretcher slides under at 1.5s, centered on 巨B)!
          const onBedY = this.beatTimer >= 1.5 ? rc.y + 0.14 : rc.y;
          const centerOffset = this.beatTimer >= 1.5 ? 0.92 : 0;
          actor.doll.root.position.set(
            ringKOX + carryFwdX * centerOffset,
            onBedY,
            ringKOZ + carryFwdZ * centerOffset
          );
          actor.doll.root.rotation.y = carryYaw;
          knockedDown = true;
          dizzy = 1.0;
          expression = 'sleepy';
        } else {
          // Lying dead-center on the extra-long stretcher with plenty of spare room at head & feet!
          const p = this.barnabyCarryProgress;
          const baseY = THREE.MathUtils.lerp(rc.y, sidelineY, p);
          const bedY = p < 0.98 ? baseY + 0.62 + Math.sin(elapsed * 9) * 0.03 : baseY + 0.14;
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(ringKOX, sidelineX, p) + carryFwdX * 0.92,
            bedY,
            THREE.MathUtils.lerp(ringKOZ, sidelineZ, p) + carryFwdZ * 0.92
          );
          actor.doll.root.rotation.y = carryYaw;
          knockedDown = true;
          dizzy = 0.95;
          expression = 'sleepy';
        }
      } else if (
        beat === 'thickFootEnter' ||
        beat === 'heroStruggle' ||
        beat === 'noseFlower' ||
        beat === 'flowerScold' ||
        beat === 'finalClash' ||
        beat === 'finalKO' ||
        beat === 'smashPlaque' ||
        beat === 'victory'
      ) {
        // Carried far away South on the stretcher and never returns to the ring!
        const p = this.barnabyCarryProgress;
        const baseY = THREE.MathUtils.lerp(rc.y, sidelineY, p);
        const bedY = p < 0.99 ? baseY + 0.62 + Math.sin(elapsed * 9) * 0.03 : baseY + 0.14;
        actor.doll.root.position.set(
          THREE.MathUtils.lerp(ringKOX, sidelineX, p) + carryFwdX * 0.92,
          bedY,
          THREE.MathUtils.lerp(ringKOZ, sidelineZ, p) + carryFwdZ * 0.92
        );
        actor.doll.root.rotation.y = carryYaw;
        knockedDown = true;
        dizzy = 0.85;
        expression = 'sleepy';
      }

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed,
        maxSpeed: 3.4,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        kungfu,
        holdingNose,
        knockedDown,
        dizzy,
        expression,
      });
      return;
    }

    // --- A2. 大B & 大B 2號: Rush onto the ring with the stretcher & carry KO'd 巨B off to the sideline! ---
    if (actor === this.bigB || actor === this.bigB2) {
      const isBigB = actor === this.bigB;
      // 大B carries the front handles (+1.12 along carry direction); 大B 2號 carries the rear handles (-1.12)
      const endSign = isBigB ? 1 : -1;
      let speed = 0;
      let carrying = false;
      let expression: RabbitExpression = 'surprised';

      const waitX = isBigB ? rc.x + 0.9 : rc.x + 2.6;
      const waitZ = rc.z - 5.9;
      const grabX = ringKOX + carryFwdX * endSign * 2.22;
      const grabZ = ringKOZ + carryFwdZ * endSign * 2.22;
      const dropX = sidelineX + carryFwdX * endSign * 2.22;
      const dropZ = sidelineZ + carryFwdZ * endSign * 2.22;
      const dropY = getTerrainHeight(dropX, dropZ);

      if (
        beat === 'arrival' ||
        beat === 'plaque' ||
        beat === 'blackDogEnter' ||
        beat === 'barnabyStepUp'
      ) {
        const arrived = this.stepRabbitSpot(actor, waitX, waitZ, dt, 3.6);
        speed = arrived ? 0 : 3.6;
        if (arrived) {
          actor.doll.root.rotation.y = lerpAngle(
            actor.doll.root.rotation.y,
            yawToward(actor.doll.root.position, rc.x, rc.z),
            1 - Math.exp(-8 * dt)
          );
        }
        expression = 'surprised';
      } else if (beat === 'barnabyStinkKO') {
        if (this.beatTimer < 1.05) {
          actor.doll.root.rotation.y = lerpAngle(
            actor.doll.root.rotation.y,
            yawToward(actor.doll.root.position, ringBarnabyX, ringBarnabyZ),
            1 - Math.exp(-8 * dt)
          );
          expression = 'surprised';
        } else if (this.beatTimer < 1.75) {
          // Sprint up onto the ring to the front & rear handles of the stretcher!
          const rush = Math.min(1, (this.beatTimer - 1.05) / 0.65);
          const startY = getTerrainHeight(waitX, waitZ);
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(waitX, grabX, rush),
            THREE.MathUtils.lerp(startY, rc.y, rush) + Math.sin(rush * Math.PI) * 0.65,
            THREE.MathUtils.lerp(waitZ, grabZ, rush)
          );
          actor.doll.root.rotation.y = carryYaw;
          speed = rush < 1 ? 4.5 : 0;
          carrying = rush >= 0.8;
          expression = 'surprised';
        } else {
          // Carry the stretcher together off the ring to the sideline!
          const p = this.barnabyCarryProgress;
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(grabX, dropX, p),
            THREE.MathUtils.lerp(rc.y, dropY, p) + (p > 0 && p < 0.98 ? Math.abs(Math.sin(elapsed * 9)) * 0.06 : 0),
            THREE.MathUtils.lerp(grabZ, dropZ, p)
          );
          actor.doll.root.rotation.y = carryYaw;
          speed = p < 1 ? 1.9 : 0;
          carrying = p < 0.98;
          expression = 'surprised';
        }
      } else {
        // Keep carrying 巨B on the stretcher far away South and stay far away (never returning)!
        const p = this.barnabyCarryProgress;
        actor.doll.root.position.set(
          THREE.MathUtils.lerp(grabX, dropX, p),
          THREE.MathUtils.lerp(rc.y, dropY, p) + (p > 0 && p < 0.99 ? Math.abs(Math.sin(elapsed * 6.5)) * 0.05 : 0),
          THREE.MathUtils.lerp(grabZ, dropZ, p)
        );
        actor.doll.root.rotation.y = carryYaw;
        speed = p < 0.99 ? 1.9 : 0;
        carrying = p < 0.99;
        expression = 'surprised';
      }

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        carrying,
        expression,
      });
      return;
    }

    // --- B. 粗腳門弟子·兔真 (Hero): Enters with Bruce Lee nose-flick, struggles, catches flower, KOs Black Dog, shatters plaque! ---
    if (actor === this.thickFootHero) {
      let speed = 0;
      let kungfu: KungFuPose = 'none';
      let holdingNose = false;
      let noseFlick = false;
      let dizzy = 0;
      let expression: RabbitExpression = 'angry';

      const heroRingSpotX = rc.x + 1.85;
      const heroRingSpotZ = rc.z - 0.15;

      if (
        beat === 'arrival' ||
        beat === 'plaque' ||
        beat === 'blackDogEnter' ||
        beat === 'barnabyStepUp' ||
        beat === 'barnabyStinkKO'
      ) {
        const waitX = rc.x + 6.8;
        const waitZ = rc.z - 4.4;
        const arrived = this.stepRabbitSpot(actor, waitX, waitZ, dt, 3.6);
        speed = arrived ? 0 : 3.6;
        if (arrived) {
          actor.doll.root.rotation.y = lerpAngle(
            actor.doll.root.rotation.y,
            yawToward(actor.doll.root.position, rc.x - 2.2, rc.z),
            1 - Math.exp(-8 * dt)
          );
          kungfu = 'stance';
        }
      } else if (beat === 'thickFootEnter') {
        // Vault heroically from ringside straight onto the boxing ring to face Black Dog!
        const startX = rc.x + 6.8;
        const startZ = rc.z - 4.4;
        const startY = getTerrainHeight(startX, startZ);
        const p = Math.min(1, this.beatTimer / 0.95);
        actor.doll.root.position.set(
          THREE.MathUtils.lerp(startX, heroRingSpotX, p),
          THREE.MathUtils.lerp(startY, rc.y, p) + Math.sin(p * Math.PI) * 1.25,
          THREE.MathUtils.lerp(startZ, heroRingSpotZ, p)
        );
        actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 1.35, rc.z);
        if (p < 1) {
          kungfu = 'flyingKick';
        } else {
          // Iconic Bruce Lee nose-flick right after landing in the ring!
          noseFlick = this.beatTimer < 2.3;
          kungfu = noseFlick ? 'none' : 'stance';
        }
      } else if (beat === 'heroStruggle') {
        // Exchanges early blows in the ring, then gets overwhelmed by Black Dog's stink while holding nose!
        if (this.beatTimer < 0.62) {
          const lunge = Math.sin((this.beatTimer / 0.62) * Math.PI) * 0.45;
          actor.doll.root.position.set(heroRingSpotX - lunge, rc.y, heroRingSpotZ);
          actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 1.35, rc.z);
          kungfu = this.beatTimer < 0.3 ? 'punch' : 'kick';
          expression = 'angry';
        } else {
          // Staggers back holding nose — distracted and losing ground!
          const recoil = Math.min(1, (this.beatTimer - 0.62) / 0.7);
          actor.doll.root.position.set(heroRingSpotX + recoil * 0.55, rc.y, heroRingSpotZ);
          actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 1.35, rc.z);
          holdingNose = true;
          dizzy = 0.55;
          expression = 'surprised';
        }
      } else if (beat === 'noseFlower') {
        // Catches the flower tossed by 啡色粗腳兔, plugs nose, and locks in with full focus!
        actor.doll.root.position.set(heroRingSpotX + 0.45, rc.y, heroRingSpotZ);
        if (!this.triggeredFlowerCatch) {
          if (this.thickFootTwin) {
            actor.doll.root.rotation.y = lerpAngle(
              actor.doll.root.rotation.y,
              yawToward(
                actor.doll.root.position,
                this.thickFootTwin.doll.root.position.x,
                this.thickFootTwin.doll.root.position.z
              ),
              1 - Math.exp(-8 * dt)
            );
          }
          holdingNose = true;
          dizzy = 0.4;
          expression = 'surprised';
        } else {
          actor.doll.root.rotation.y = lerpAngle(
            actor.doll.root.rotation.y,
            yawToward(actor.doll.root.position, rc.x - 1.35, rc.z),
            1 - Math.exp(-10 * dt)
          );
          kungfu = 'stance';
          expression = 'happy';
        }
      } else if (beat === 'flowerScold') {
        // Evenly-matched kung-fu exchange while Black Dog scolds about picking wild flowers!
        const bdPos = this.blackDog.root.position;
        actor.doll.root.rotation.y = yawToward(actor.doll.root.position, bdPos.x, bdPos.z);
        const wave = Math.sin(this.beatTimer * 5.2);
        actor.doll.root.position.set(
          THREE.MathUtils.lerp(heroRingSpotX + 0.3, rc.x - 0.1, Math.max(0, -wave)),
          rc.y + Math.max(0, -wave) * 0.18,
          heroRingSpotZ
        );
        kungfu = wave < 0 ? (Math.floor(this.beatTimer * 2.5) % 2 === 0 ? 'punch' : 'kick') : 'stance';
      } else if (beat === 'finalClash') {
        // Now 兔真 takes the upper hand (佔上風), driving Black Dog onto the back foot!
        const bdPos = this.blackDog.root.position;
        actor.doll.root.rotation.y = yawToward(actor.doll.root.position, bdPos.x, bdPos.z);

        if (this.beatTimer < 0.7) {
          const u = this.beatTimer / 0.7;
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(heroRingSpotX + 0.2, rc.x - 0.35, Math.sin(u * Math.PI)),
            rc.y + Math.sin(u * Math.PI) * 0.25,
            heroRingSpotZ + Math.sin(u * Math.PI) * 0.2
          );
          kungfu = 'kick';
        } else {
          const u = Math.min(1, (this.beatTimer - 0.7) / 0.65);
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(heroRingSpotX, rc.x - 0.55, u),
            rc.y,
            heroRingSpotZ
          );
          kungfu = u < 0.5 ? 'punch' : 'kick';
        }
      } else if (beat === 'finalKO') {
        // Finishing soaring flying kick launching Black Dog out of the city!
        actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 2.0, rc.z);

        if (this.beatTimer < 0.85) {
          const p = this.beatTimer / 0.85;
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(rc.x - 0.45, rc.x - 1.15, Math.sin(p * Math.PI)),
            rc.y + Math.sin(p * Math.PI) * 1.2,
            heroRingSpotZ
          );
          kungfu = 'flyingKick';
        } else {
          actor.doll.root.position.set(rc.x - 0.15, rc.y, heroRingSpotZ);
          kungfu = 'stance';
          expression = 'happy';
        }
      } else if (beat === 'smashPlaque') {
        // After defeating Black Dog, leap straight from the ring up to the terrace to shatter "兔村病夫"!
        const startX = rc.x - 0.15;
        const startZ = heroRingSpotZ;
        const strikeX = st.x + 0.95;
        const strikeZ = st.z + 1.15;
        const strikeY = st.y + 0.35;

        if (this.beatTimer < 0.92) {
          const p = Math.min(1, this.beatTimer / 0.6);
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(startX, strikeX, p),
            THREE.MathUtils.lerp(rc.y, strikeY, p) + Math.sin(p * Math.PI) * 0.85,
            THREE.MathUtils.lerp(startZ, strikeZ, p)
          );
          actor.doll.root.rotation.y = yawToward(
            actor.doll.root.position,
            this.whiteDog.root.position.x,
            this.whiteDog.root.position.z
          );
          kungfu = 'flyingKick';
        } else {
          // Heroic landing back inside the boxing ring!
          const landP = Math.min(1, (this.beatTimer - 0.92) / 0.45);
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(strikeX, rc.x - 0.25, landP),
            THREE.MathUtils.lerp(strikeY, rc.y, landP) + Math.sin(landP * Math.PI) * 0.45,
            THREE.MathUtils.lerp(strikeZ, rc.z + 0.2, landP)
          );
          actor.doll.root.rotation.y = yawToward(
            actor.doll.root.position,
            this.whiteDog.root.position.x,
            this.whiteDog.root.position.z
          );
          // Cool Bruce Lee nose-flick after shattering the "兔村病夫" plaque!
          noseFlick = landP >= 1 && this.beatTimer < 2.8;
          kungfu = noseFlick ? 'none' : 'stance';
          expression = 'happy';
        }
      } else if (beat === 'victory') {
        // Triumphant center-ring victory pose with periodic Bruce Lee nose-flick!
        actor.doll.root.position.set(
          rc.x,
          rc.y + Math.abs(Math.sin(elapsed * 5.2)) * 0.18,
          rc.z
        );
        actor.doll.root.rotation.y = lerpAngle(
          actor.doll.root.rotation.y,
          Math.sin(elapsed * 0.8) * 0.35,
          1 - Math.exp(-6 * dt)
        );
        noseFlick = elapsed % 3.2 < 1.1;
        kungfu = noseFlick ? 'none' : 'stance';
        expression = 'happy';
      }

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed,
        maxSpeed: 4.8,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        kungfu,
        holdingNose,
        noseFlick,
        dizzy,
        expression,
      });
      return;
    }

    // --- B2. 啡色粗腳兔 (Twin): Cheers ringside & tosses the fragrant flower to 白色粗腳兔! ---
    if (actor === this.thickFootTwin) {
      let speed = 0;
      let kungfu: KungFuPose = 'none';
      let feedingDuck = false;
      let expression: RabbitExpression = 'angry';

      const targetX =
        beat === 'heroStruggle' || beat === 'noseFlower' ? rc.x + 5.55 : rc.x + 6.25;
      const targetZ =
        beat === 'heroStruggle' || beat === 'noseFlower' ? rc.z + 1.65 : rc.z + 0.15;
      const twinRushSpeed = getActivityApproachSpeed('dojoRaid', 4.4, actor.doll.config.id);
      const arrived = this.stepRabbitSpot(actor, targetX, targetZ, dt, twinRushSpeed);
      speed = arrived ? 0 : twinRushSpeed;

      if (arrived) {
        const lookX =
          beat === 'noseFlower' && this.thickFootHero
            ? this.thickFootHero.doll.root.position.x
            : rc.x;
        const lookZ =
          beat === 'noseFlower' && this.thickFootHero
            ? this.thickFootHero.doll.root.position.z
            : rc.z;
        actor.doll.root.rotation.y = lerpAngle(
          actor.doll.root.rotation.y,
          yawToward(actor.doll.root.position, lookX, lookZ),
          1 - Math.exp(-9 * dt)
        );

        if (beat === 'noseFlower') {
          feedingDuck = this.beatTimer < 0.72;
          expression = 'happy';
          if (this.triggeredFlowerCatch) {
            const hop = Math.abs(Math.sin(elapsed * 7.5)) * 0.28;
            actor.doll.root.position.y =
              getTerrainHeight(actor.doll.root.position.x, actor.doll.root.position.z) + hop;
            kungfu = 'punch';
          }
        } else if (beat === 'smashPlaque' || beat === 'finalKO' || beat === 'victory') {
          expression = 'happy';
          const hop = Math.abs(Math.sin(elapsed * 7.5)) * 0.3;
          actor.doll.root.position.y =
            getTerrainHeight(actor.doll.root.position.x, actor.doll.root.position.z) + hop;
          kungfu = 'punch';
        } else if (beat === 'heroStruggle' || beat === 'barnabyStinkKO') {
          expression = 'surprised';
        } else {
          expression = 'angry';
          kungfu = 'stance';
        }
      }

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        kungfu,
        feedingDuck,
        expression,
      });
      return;
    }

    // --- C. ALL OTHER VILLAGERS: Sprint over to surround the boxing ring & react! ---
    const slot = this.spectators.find((s) => s.actor === actor);
    if (!slot) {
      return;
    }

    const spectatorRushSpeed = getActivityApproachSpeed('dojoRaid', 2.6, actor.doll.config.id);
    const arrived = this.stepRabbitSpot(
      actor,
      slot.targetPos.x,
      slot.targetPos.z,
      dt,
      spectatorRushSpeed
    );
    let expression: RabbitExpression = 'surprised';
    let kungfu: KungFuPose = 'none';

    if (arrived) {
      actor.doll.root.rotation.y = lerpAngle(
        actor.doll.root.rotation.y,
        yawToward(actor.doll.root.position, rc.x, rc.z),
        1 - Math.exp(-8 * dt)
      );

      // Lively crowd hopping & reactions matching each story beat!
      const isCheering = beat === 'smashPlaque' || beat === 'finalKO' || beat === 'victory';
      const isGasping = beat === 'barnabyStinkKO';
      if (isCheering) {
        expression = 'happy';
        const hop = Math.abs(Math.sin(elapsed * 7.5 + slot.hopPhase)) * 0.32;
        actor.doll.root.position.y =
          getTerrainHeight(actor.doll.root.position.x, actor.doll.root.position.z) + hop;
        if (actor === this.thickFootTwin) kungfu = 'punch';
      } else if (isGasping) {
        expression = 'surprised';
        actor.doll.root.position.y = getTerrainHeight(
          actor.doll.root.position.x,
          actor.doll.root.position.z
        );
      } else {
        expression = actor === this.thickFootTwin ? 'angry' : 'surprised';
        const bounce = Math.abs(Math.sin(elapsed * 4.2 + slot.hopPhase)) * 0.08;
        actor.doll.root.position.y =
          getTerrainHeight(actor.doll.root.position.x, actor.doll.root.position.z) + bounce;
      }

      // Occasional crowd speech bubbles so the whole village feels alive!
      const isFlowerGuilt =
        beat === 'flowerScold' || (beat === 'noseFlower' && this.triggeredFlowerCatch);
      slot.cheerCooldown -= dt;
      if (slot.cheerCooldown <= 0 && !actor.dialogueCloud.isVisiblyShowing()) {
        const pool = isFlowerGuilt
          ? t().dojoRaid.crowdFlowerGuiltLines
          : isCheering
          ? t().dojoRaid.crowdCheerLines
          : isGasping
          ? t().dojoRaid.crowdGaspLines
          : t().dojoRaid.crowdArriveLines;
        const chance = isFlowerGuilt ? 0.55 : 0.28;
        if (Math.random() < chance && pool.length > 0) {
          const line = pool[Math.floor(Math.random() * pool.length)];
          actor.dialogueCloud.showTemporaryLine(line, 2.8);
        }
        slot.cheerCooldown = isFlowerGuilt ? 1.4 + Math.random() * 1.8 : 2.6 + Math.random() * 3.0;
      }
    }

    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: arrived ? 0 : spectatorRushSpeed,
      maxSpeed: 4.5,
      verticalVelocity: 0,
      isGrounded: true,
      justLanded: false,
      kungfu,
      expression,
    });
  }

  /**
   * Moves a character smoothly from the ground below the West stairs, up the 5-step
   * royal-navy staircase, and onto their spot on top of the championship terrace.
   */
  private positionOnStageClimb(
    obj: THREE.Object3D,
    rawProgress: number,
    startX: number,
    startZ: number,
    finalX: number,
    finalZ: number,
    dt: number,
    footOffset = 0.025
  ): void {
    const st = this.stageTopCenter;
    const stairFootX = st.x - 3.65;
    const stairTopX = st.x - 2.15;
    const footY = getTerrainHeight(stairFootX, st.z);

    let x = startX;
    let y = getTerrainHeight(startX, startZ) + footOffset;
    let z = startZ;
    let targetYaw = Math.PI / 2;

    if (rawProgress <= 0) {
      // Pre-climb slow walk toward the stair approach
      const pre = THREE.MathUtils.clamp(1 + rawProgress * 2.2, 0, 1);
      x = THREE.MathUtils.lerp(startX, st.x - 5.8, pre);
      z = startZ;
      y = getTerrainHeight(x, z) + footOffset;
      targetYaw = yawToward(new THREE.Vector3(x, y, z), stairFootX, st.z);
    } else if (rawProgress < 0.36) {
      // Ground walk to the foot of the West stairs
      const u = rawProgress / 0.36;
      x = THREE.MathUtils.lerp(st.x - 5.8, stairFootX, u);
      z = THREE.MathUtils.lerp(startZ, st.z, u);
      y = getTerrainHeight(x, z) + footOffset;
      targetYaw = yawToward(new THREE.Vector3(x, y, z), stairTopX, st.z);
    } else if (rawProgress < 0.72) {
      // Slowly climbing the 6-step West stone staircase with riser clearance so feet never clip steps
      const u = (rawProgress - 0.36) / 0.36;
      x = THREE.MathUtils.lerp(stairFootX, stairTopX, u);
      z = st.z;
      const stepClearance = Math.sin(u * Math.PI) * 0.24;
      const stepBob = Math.abs(Math.sin(u * 6 * Math.PI)) * 0.06;
      y = THREE.MathUtils.lerp(footY, st.y, u) + stepClearance + stepBob + footOffset;
      targetYaw = Math.PI / 2;
    } else if (rawProgress < 1) {
      // Stepping across the terrace deck to final mark
      const u = (rawProgress - 0.72) / 0.28;
      x = THREE.MathUtils.lerp(stairTopX, finalX, u);
      z = THREE.MathUtils.lerp(st.z, finalZ, u);
      y = st.y + footOffset;
      targetYaw = yawToward(new THREE.Vector3(x, y, z), finalX, finalZ);
    } else {
      x = finalX;
      y = st.y + footOffset;
      z = finalZ;
      targetYaw = yawToward(new THREE.Vector3(x, y, z), this.ringCenter.x, this.ringCenter.z);
    }

    obj.position.set(x, y, z);
    obj.rotation.y = lerpAngle(obj.rotation.y, targetYaw, 1 - Math.exp(-8 * dt));
  }

  /**
   * Moves a fleeing character from their spot on top of the terrace, across the deck
   * to the West staircase, and down the 6-step staircase onto the ground.
   */
  private positionOnStageDescend(
    obj: THREE.Object3D,
    rawProgress: number,
    startX: number,
    startZ: number,
    dt: number,
    footOffset = 0.025
  ): void {
    const st = this.stageTopCenter;
    const stairTopX = st.x - 2.15;
    const stairFootX = st.x - 3.65;
    const footY = getTerrainHeight(stairFootX, st.z);
    const p = THREE.MathUtils.clamp(rawProgress, 0, 1);

    let x = startX;
    let y = st.y + footOffset;
    let z = startZ;
    let targetYaw = -Math.PI / 2;

    if (p < 0.48) {
      const u = p / 0.48;
      x = THREE.MathUtils.lerp(startX, stairTopX, u);
      z = THREE.MathUtils.lerp(startZ, st.z, u);
      y = st.y + footOffset;
      targetYaw = yawToward(new THREE.Vector3(x, y, z), stairTopX, st.z);
    } else {
      const u = (p - 0.48) / 0.52;
      x = THREE.MathUtils.lerp(stairTopX, stairFootX, u);
      z = st.z;
      const stepClearance = Math.sin(u * Math.PI) * 0.24;
      const stepBob = Math.abs(Math.sin(u * 6 * Math.PI)) * 0.06;
      y = THREE.MathUtils.lerp(st.y, footY, u) + stepClearance + stepBob + footOffset;
      targetYaw = -Math.PI / 2;
    }

    obj.position.set(x, y, z);
    obj.rotation.y = lerpAngle(obj.rotation.y, targetYaw, 1 - Math.exp(-10 * dt));
  }

  private stepRabbitSpot(
    actor: RabbitActor,
    tx: number,
    tz: number,
    dt: number,
    speed: number
  ): boolean {
    const pos = actor.doll.root.position;
    const dist = Math.hypot(tx - pos.x, tz - pos.z);
    if (dist < 0.45) return true;

    // Steer around the 10x10 boxing ring so walking rabbits never clip through it!
    const rc = this.ringCenter;
    const ringHalf = 5.55;
    let steerX = tx;
    let steerZ = tz;

    // Check if the straight path from pos -> (tx, tz) intersects the boxing ring AABB
    const minX = rc.x - ringHalf;
    const maxX = rc.x + ringHalf;
    const minZ = rc.z - ringHalf;
    const maxZ = rc.z + ringHalf;
    const dx = tx - pos.x;
    const dz = tz - pos.z;
    let tEnter = 0;
    let tExit = 1;
    let hitsRing = true;
    if (Math.abs(dx) < 1e-5) {
      if (pos.x < minX || pos.x > maxX) hitsRing = false;
    } else {
      const tx1 = (minX - pos.x) / dx;
      const tx2 = (maxX - pos.x) / dx;
      tEnter = Math.max(tEnter, Math.min(tx1, tx2));
      tExit = Math.min(tExit, Math.max(tx1, tx2));
    }
    if (Math.abs(dz) < 1e-5) {
      if (pos.z < minZ || pos.z > maxZ) hitsRing = false;
    } else {
      const tz1 = (minZ - pos.z) / dz;
      const tz2 = (maxZ - pos.z) / dz;
      tEnter = Math.max(tEnter, Math.min(tz1, tz2));
      tExit = Math.min(tExit, Math.max(tz1, tz2));
    }
    if (hitsRing && tEnter <= tExit) {
      const northZ = rc.z - ringHalf - 1.1;
      const southZ = rc.z + ringHalf + 1.1;
      const northCost = Math.abs(pos.z - northZ) + Math.abs(tz - northZ);
      const southCost = Math.abs(pos.z - southZ) + Math.abs(tz - southZ);
      const detourZ = northCost <= southCost ? northZ : southZ;
      if (pos.z > minZ - 0.35 && pos.z < maxZ + 0.35) {
        steerX = pos.x;
        steerZ = detourZ;
      } else {
        steerX = tx;
        steerZ = detourZ;
      }
    }

    // Anti-stuck tracker: if a rabbit makes little progress, switch to direct tangential slide (bypassing conflicting avoidance)
    let tracker = this.stuckTrackers.get(actor);
    if (!tracker) {
      tracker = {
        lastX: pos.x,
        lastZ: pos.z,
        stuckTime: 0,
        totalStuck: 0,
        detourSign: 1,
        detourTimer: 0,
      };
      this.stuckTrackers.set(actor, tracker);
    }
    const moved = Math.hypot(pos.x - tracker.lastX, pos.z - tracker.lastZ);
    tracker.lastX = pos.x;
    tracker.lastZ = pos.z;

    if (moved < speed * dt * 0.25) {
      tracker.stuckTime += dt;
      tracker.totalStuck += dt;
      if (tracker.stuckTime > 0.32) {
        tracker.stuckTime = 0;
        if (tracker.detourTimer > 0) {
          tracker.detourSign *= -1;
        }
        tracker.detourTimer = 1.1;
      }
    } else {
      tracker.stuckTime = Math.max(0, tracker.stuckTime - dt * 2.0);
      tracker.totalStuck = Math.max(0, tracker.totalStuck - dt * 0.8);
    }

    if (tracker.totalStuck > 1.8) {
      // Hop cleanly past stubborn village props while still respecting the boxing ring keep-out!
      const toX = steerX - pos.x;
      const toZ = steerZ - pos.z;
      const toLen = Math.hypot(toX, toZ) || 1;
      const step = Math.min(toLen, speed * dt);
      pos.x += (toX / toLen) * step;
      pos.z += (toZ / toLen) * step;
      actor.doll.root.rotation.y = lerpAngle(
        actor.doll.root.rotation.y,
        Math.atan2(toX, toZ),
        1 - Math.exp(-9 * dt)
      );
    } else if (tracker.detourTimer > 0) {
      tracker.detourTimer -= dt;
      const toX = steerX - pos.x;
      const toZ = steerZ - pos.z;
      const toLen = Math.hypot(toX, toZ) || 1;
      const ang = Math.atan2(toX / toLen, toZ / toLen) + tracker.detourSign * 1.35;
      const step = speed * dt;
      pos.x += Math.sin(ang) * step;
      pos.z += Math.cos(ang) * step;
      actor.doll.root.rotation.y = lerpAngle(actor.doll.root.rotation.y, ang, 1 - Math.exp(-9 * dt));
      resolveCircleCollisions(pos, 0.42, this.colliders);
    } else {
      stepRabbitTowardTarget(actor, steerX, steerZ, speed, dt, 8.5, this.colliders, 0.42);
      resolveCircleCollisions(pos, 0.42, this.colliders);
    }

    // Hard keep-out push against the boxing ring exterior
    const relX = pos.x - rc.x;
    const relZ = pos.z - rc.z;
    if (Math.abs(relX) < ringHalf && Math.abs(relZ) < ringHalf) {
      const penX = ringHalf - Math.abs(relX);
      const penZ = ringHalf - Math.abs(relZ);
      if (penX < penZ) {
        pos.x = rc.x + (relX >= 0 ? ringHalf : -ringHalf);
      } else {
        pos.z = rc.z + (relZ >= 0 ? ringHalf : -ringHalf);
      }
    }

    pos.y = getTerrainHeight(pos.x, pos.z);
    return false;
  }

  private stepDogToward(
    dog: StinkyDogDoll,
    tx: number,
    tz: number,
    dt: number,
    speed: number
  ): boolean {
    const pos = dog.root.position;
    const dx = tx - pos.x;
    const dz = tz - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.16) {
      pos.x = tx;
      pos.z = tz;
      pos.y = getTerrainHeight(pos.x, pos.z);
      return true;
    }
    const step = Math.min(dist, speed * dt);
    pos.x += (dx / dist) * step;
    pos.z += (dz / dist) * step;
    pos.y = getTerrainHeight(pos.x, pos.z);
    dog.root.rotation.y = lerpAngle(
      dog.root.rotation.y,
      Math.atan2(dx, dz),
      1 - Math.exp(-10 * dt)
    );
    return false;
  }

  /** Computes dramatic Hong-Kong martial-arts movie camera angles & FOV scaling per beat! */
  private computeCameraDirective(beat: DojoRaidBeatId, elapsed: number): DojoRaidCameraDirective {
    const rc = this.ringCenter;
    let fovScale = 0.8;
    let smoothSpeed = 3.2;

    if (beat === 'arrival') {
      // Sweep from the West stair foot (showing 訓覺兔 leading the two dogs slowly up the stairs) to a wide village shot!
      const st = this.stageTopCenter;
      const sweep = Math.min(1, this.beatTimer / 4.8);
      this.camPos.set(
        THREE.MathUtils.lerp(st.x - 3.6, rc.x + 1.8, sweep),
        THREE.MathUtils.lerp(st.y + 2.2, rc.y + 4.8, sweep),
        THREE.MathUtils.lerp(st.z + 6.8, rc.z + 10.6, sweep)
      );
      this.camLookAt.set(
        THREE.MathUtils.lerp(st.x - 1.8, rc.x - 1.6, sweep),
        THREE.MathUtils.lerp(st.y - 0.25, rc.y + 1.5, sweep),
        st.z
      );
      fovScale = THREE.MathUtils.lerp(0.86, 1.12, sweep);
      smoothSpeed = 2.6;
    } else if (beat === 'plaque') {
      // Dramatic low-angle close-up looking UP at Black & White dogs on the West championship terrace holding "兔村病夫"!
      const st = this.stageTopCenter;
      this.camPos.set(st.x + 3.6, st.y + 0.15, st.z + 3.2);
      this.camLookAt.set(st.x + 0.15, st.y + 0.95, st.z + 0.55);
      fovScale = 0.68;
      smoothSpeed = 3.6;
    } else if (beat === 'blackDogEnter') {
      // Dramatic low-angle shot tracking Black Dog speaking on the high terrace & leaping down into the ring!
      this.camPos.set(rc.x + 3.6, rc.y + 1.35, rc.z + 5.2);
      this.camLookAt.set(rc.x - 1.8, rc.y + 1.65, rc.z - 0.1);
      fovScale = 0.78;
      smoothSpeed = 3.4;
    } else if (beat === 'barnabyStepUp') {
      // Heroic two-shot framing 巨B squaring off against Black Dog
      this.camPos.set(rc.x + 0.5, rc.y + 1.75, rc.z + 5.6);
      this.camLookAt.set(rc.x + 0.1, rc.y + 1.0, rc.z);
      fovScale = 0.78;
      smoothSpeed = 3.2;
    } else if (beat === 'barnabyStinkKO') {
      // Frame 巨B clutching nose & collapsing from the stink, then pull back wider/higher so the whole long stretcher is visible!
      const carryPull = Math.min(1, Math.max(0, (this.beatTimer - 1.2) / 1.2));
      this.camPos.set(
        rc.x + 1.4 + carryPull * 3.2,
        rc.y + 1.9 + carryPull * 1.85,
        rc.z + 5.8 + carryPull * 5.2
      );
      this.camLookAt.set(
        rc.x + 0.8 + carryPull * 0.5,
        rc.y + 0.9,
        rc.z + 0.2 + carryPull * 3.1
      );
      fovScale = 0.76 + carryPull * 0.18;
      smoothSpeed = 3.6;
    } else if (beat === 'thickFootEnter') {
      // Hero entrance tracking 白色粗腳兔 charging in!
      const hp = this.thickFootHero ? this.thickFootHero.doll.root.position : rc;
      this.camPos.set(hp.x + 2.4, hp.y + 1.65, hp.z + 4.6);
      this.camLookAt.set(hp.x - 0.8, hp.y + 0.9, hp.z - 0.2);
      fovScale = 0.8;
      smoothSpeed = 3.6;
    } else if (beat === 'smashPlaque') {
      // EPIC low-angle impact FOV looking up at the soaring flying kick shattering "兔村病夫" on the championship terrace!
      const st = this.stageTopCenter;
      this.camPos.set(st.x + 3.1, st.y - 0.1, st.z + 4.2);
      this.camLookAt.set(st.x + 0.35, st.y + 0.95, st.z + 0.85);
      fovScale = 0.66;
      smoothSpeed = 5.0;
    } else if (beat === 'heroStruggle') {
      // Ring two-shot showing 白色粗腳兔 holding nose & struggling against Black Dog's stinky blast!
      this.camPos.set(rc.x + 0.8, rc.y + 1.7, rc.z + 5.1);
      this.camLookAt.set(rc.x + 0.15, rc.y + 0.95, rc.z - 0.05);
      fovScale = 0.72;
      smoothSpeed = 4.0;
    } else if (beat === 'noseFlower') {
      // First frame 啡色粗腳兔 tossing the flower across to 白色粗腳兔, then zoom in on the flower-plugged nose!
      const hp = this.thickFootHero ? this.thickFootHero.doll.root.position : rc;
      if (this.beatTimer < 1.15) {
        this.camPos.set(rc.x + 1.8, rc.y + 2.0, rc.z + 5.6);
        this.camLookAt.set(rc.x + 1.4, rc.y + 1.15, rc.z + 0.4);
        fovScale = 0.76;
        smoothSpeed = 3.6;
      } else {
        this.camPos.set(hp.x - 1.55, hp.y + 1.32, hp.z + 2.35);
        this.camLookAt.set(hp.x, hp.y + 1.05, hp.z);
        fovScale = 0.6;
        smoothSpeed = 4.2;
      }
    } else if (beat === 'flowerScold' || beat === 'finalClash') {
      // Dynamic orbiting kung-fu showdown during the flower-scold clash & 兔真 taking the upper hand!
      const ang = (beat === 'flowerScold' ? 0.1 : -0.18) - this.beatTimer * 0.3;
      this.camPos.set(rc.x + Math.sin(ang) * 5.8, rc.y + 1.85, rc.z + Math.cos(ang) * 5.8);
      this.camLookAt.set(rc.x - 0.35, rc.y + 1.0, rc.z);
      fovScale = 0.76;
      smoothSpeed = 4.2;
    } else if (beat === 'finalKO') {
      // Pan up to watch Black Dog rocket out of the city after the finishing flying kick!
      const track = Math.min(1, Math.max(0, (this.beatTimer - 0.45) / 1.3));
      const bd = this.blackDog.root.position;
      this.camPos.set(rc.x + 2.4, rc.y + 1.85, rc.z + 6.4);
      if (this.triggeredFinalImpact && this.blackDog.root.visible) {
        this.camLookAt.set(
          THREE.MathUtils.lerp(rc.x - 0.5, bd.x * 0.45 + rc.x * 0.55, track),
          THREE.MathUtils.lerp(rc.y + 1.1, Math.min(bd.y, rc.y + 7.5), track),
          THREE.MathUtils.lerp(rc.z, bd.z * 0.45 + rc.z * 0.55, track)
        );
      } else {
        this.camLookAt.set(rc.x - 0.25, rc.y + 1.1, rc.z);
      }
      fovScale = 0.88;
      smoothSpeed = 3.8;
    } else {
      // Frame the championship terrace & West staircase first so the camera clearly catches White Dog & Sleepy Bunny
      // scrambling down the stairs and splitting off (out of town vs into town), then sweep over to the cheering village!
      const st = this.stageTopCenter;
      const fleePhase = Math.min(1, Math.max(0, (this.beatTimer - 3.6) / 1.8));
      const ang = 0.15 + elapsed * 0.22;
      this.camPos.set(
        THREE.MathUtils.lerp(st.x - 2.2, rc.x + Math.sin(ang) * 9.8, fleePhase),
        THREE.MathUtils.lerp(st.y + 3.4, rc.y + 4.4, fleePhase),
        THREE.MathUtils.lerp(st.z + 11.4, rc.z + Math.cos(ang) * 9.8, fleePhase)
      );
      this.camLookAt.set(
        THREE.MathUtils.lerp(st.x - 1.6, rc.x, fleePhase),
        THREE.MathUtils.lerp(st.y + 0.1, rc.y + 0.9, fleePhase),
        THREE.MathUtils.lerp(st.z + 0.5, rc.z, fleePhase)
      );
      fovScale = 1.06;
      smoothSpeed = 2.6;
    }

    // Clamp above terrain
    const minY = getTerrainHeight(this.camPos.x, this.camPos.z) + 0.75;
    if (this.camPos.y < minY) this.camPos.y = minY;

    // Apply punchy camera shake on impacts!
    if (this.cameraShake > 0.005) {
      const s = this.cameraShake;
      this.camPos.x += (Math.random() - 0.5) * s * 0.55;
      this.camPos.y += (Math.random() - 0.5) * s * 0.45;
      this.camLookAt.x += (Math.random() - 0.5) * s * 0.35;
    }

    return {
      camPos: this.camPos,
      lookAt: this.camLookAt,
      fovScale,
      smoothSpeed,
    };
  }
}
