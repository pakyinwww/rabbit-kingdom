import * as THREE from 'three';
import { t, type DojoRaidSpeaker } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';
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

export type DojoRaidBeatId =
  | 'arrival'
  | 'plaque'
  | 'blackDogEnter'
  | 'barnabyStepUp'
  | 'barnabyStinkKO'
  | 'thickFootEnter'
  | 'smashPlaque'
  | 'noseFlower'
  | 'finalKO'
  | 'victory';

const BEAT_ORDER: DojoRaidBeatId[] = [
  'arrival',
  'plaque',
  'blackDogEnter',
  'barnabyStepUp',
  'barnabyStinkKO',
  'thickFootEnter',
  'smashPlaque',
  'noseFlower',
  'finalKO',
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
 * Paints the classic martial-arts challenge plaque "兔亞病夫" onto a high-DPI canvas texture.
 */
function createPlaqueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 224;
  const ctx = canvas.getContext('2d')!;

  // Aged parchment / pale wood board fill
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#f4e7c8');
  grad.addColorStop(0.5, '#ebd8b0');
  grad.addColorStop(1, '#dfc694');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle wood grain lines
  ctx.strokeStyle = 'rgba(130, 92, 46, 0.14)';
  ctx.lineWidth = 2;
  for (let y = 12; y < canvas.height; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y + Math.sin(y * 0.15) * 3);
    ctx.stroke();
  }

  // Inner ornate red/gold border
  ctx.strokeStyle = '#7c2b1e';
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
  ctx.strokeStyle = '#c89b3c';
  ctx.lineWidth = 3;
  ctx.strokeRect(27, 27, canvas.width - 54, canvas.height - 54);

  // Bold ink calligraphy: 兔亞病夫
  ctx.fillStyle = '#181412';
  ctx.font = '900 94px "DFKai-SB", "KaiTi", "STKaiti", "Noto Serif TC", "Microsoft JhengHei", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('兔亞病夫', canvas.width / 2, canvas.height / 2 + 4);

  // Little red sect seal stamp on the left
  ctx.fillStyle = '#b42318';
  ctx.fillRect(42, 138, 26, 44);
  ctx.fillStyle = '#f4e7c8';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('臭', 55, 152);
  ctx.fillText('腳', 55, 170);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function yawToward(from: THREE.Vector3, toX: number, toZ: number): number {
  return Math.atan2(toX - from.x, toZ - from.z);
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

/**
 * Full cinematic "有人踢館" (Dojo Raid!) movie story event at the outdoor Boxing Ring:
 * 1. Stinky-Foot Sect (臭腳門) Black Dog & White Dog storm the village boxing ring;
 *    the entire village rushes over to gather around the ring.
 * 2. White Dog holds up the "兔亞病夫" plaque while Black Dog enters the ring.
 * 3. Uninvolved 巨B (Barnaby) steps into the ring to keep Rabbit Kingdom order —
 *    and gets knocked out by Black Dog's stinky-foot blast!
 * 4. 粗腳兔 (Thick-Foot Rabbit) leaps in, shatters the "兔亞病夫" plaque with a flying kick,
 *    sticks a fragrant flower on its nose to block the stink, and KOs the Black Dog!
 */
export class DojoRaidEvent {
  private readonly scene: THREE.Scene;
  private readonly ringCenter: THREE.Vector3;
  private readonly stageTopCenter: THREE.Vector3;
  private readonly colliders: CircleCollider[];
  private readonly rabbits: RabbitActor[];
  private readonly onImpactFlash: () => void;

  private readonly barnaby: RabbitActor | null;
  private readonly thickFootHero: RabbitActor | null;
  private readonly thickFootTwin: RabbitActor | null;

  private readonly blackDog: StinkyDogDoll;
  private readonly whiteDog: StinkyDogDoll;

  // Intact "兔亞病夫" plaque & shattered wood shards
  private readonly plaqueGroup: THREE.Group;
  private readonly shardsGroup: THREE.Group;
  private readonly shards: PlaqueShard[] = [];
  private plaqueShattered = false;

  // Stink blast wave particles & nose-flower sparkle petals
  private readonly stinkBurstGroup: THREE.Group;
  private readonly stinkBurstPuffs: StinkBurstPuff[] = [];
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

  // Reusable camera vectors
  private readonly camPos = new THREE.Vector3();
  private readonly camLookAt = new THREE.Vector3();

  // One-shot trigger flags per beat
  private triggeredStinkBlast = false;
  private triggeredPlaqueSmash = false;
  private triggeredFinalImpact = false;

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

    // --- Ornate "兔亞病夫" Wooden Plaque ---
    this.plaqueGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: '#5c341d', roughness: 0.72 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#d9ad48',
      roughness: 0.42,
      metalness: 0.35,
    });
    const plaqueTex = createPlaqueTexture();
    const boardMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.78 });

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.82, 0.08), frameMat);
    frame.castShadow = true;
    const faceFront = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.7), boardMat);
    faceFront.position.z = 0.043;
    const faceBack = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.7), boardMat);
    faceBack.position.z = -0.043;
    faceBack.rotation.y = Math.PI;

    // Gold corner studs
    for (const sx of [-0.82, 0.82]) {
      for (const sy of [-0.35, 0.35]) {
        const stud = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.095), goldMat);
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
      isComplete: this.revealedChars >= this.fullDialogueText.length,
      beatIndex: this.beatIndex,
      totalBeats: BEAT_ORDER.length,
    };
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
    this.triggeredPlaqueSmash = false;
    this.triggeredFinalImpact = false;

    this.spectators.length = 0;

    // Release ALL rabbits from their current activities and assign them to the event!
    const rc = this.ringCenter;
    let specIdx = 0;
    const spectatorRabbits: RabbitActor[] = [];

    for (const r of this.rabbits) {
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
      r.photoPoseActive = false;
      r.isInDojoRaidEvent = true;
      r.velocity.set(0, 0, 0);
      r.doll.setNoseFlowerVisible(false);

      if (r !== this.barnaby && r !== this.thickFootHero) {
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
      const tx = rc.x + 3.65 + row * 1.15 + (col % 2) * 0.22;
      const tz = rc.z + (colFrac - 0.5) * (4.6 + row * 1.1) - 0.25;
      const ty = getTerrainHeight(tx, tz);

      // Bring distant villagers or anyone sitting in front of the South camera lane to the East approach
      const dx = r.doll.root.position.x - rc.x;
      const dz = r.doll.root.position.z - rc.z;
      const distSq = dx * dx + dz * dz;
      if (distSq > 14 * 14 || (dx < 2.0 && dz > 1.0)) {
        const sx = tx + 3.2 + (specIdx % 3) * 1.1;
        const sz = tz + (Math.random() - 0.5) * 1.4;
        r.doll.root.position.set(sx, getTerrainHeight(sx, sz), sz);
      }

      this.spectators.push({
        actor: r,
        targetPos: new THREE.Vector3(tx, ty, tz),
        hopPhase: specIdx * 0.7,
        cheerCooldown: 0.6 + (specIdx % 5) * 0.55,
      });
      specIdx++;
    }

    // Position 巨B (Barnaby) near the east-south ringside ready to step up
    if (this.barnaby) {
      const bx = rc.x + 3.6;
      const bz = rc.z + 1.8;
      this.barnaby.doll.root.position.set(bx, getTerrainHeight(bx, bz), bz);
      this.barnaby.doll.root.rotation.y = yawToward(this.barnaby.doll.root.position, rc.x, rc.z);
    }

    // Position 白色粗腳兔 (Hero) near the north-east corner ready to charge in
    if (this.thickFootHero) {
      const hx = rc.x + 4.4;
      const hz = rc.z - 2.6;
      this.thickFootHero.doll.root.position.set(hx, getTerrainHeight(hx, hz), hz);
      this.thickFootHero.doll.root.rotation.y = yawToward(
        this.thickFootHero.doll.root.position,
        rc.x,
        rc.z
      );
    }

    // Spawn the two Stinky-Foot Sect dogs high up on the West championship terrace beside the ring!
    const st = this.stageTopCenter;
    this.blackDog.root.position.set(st.x + 0.15, st.y, st.z - 0.72);
    this.blackDog.root.rotation.y = yawToward(this.blackDog.root.position, rc.x, rc.z);
    this.blackDog.root.visible = true;

    this.whiteDog.root.position.set(st.x + 0.05, st.y, st.z + 0.72);
    this.whiteDog.root.rotation.y = yawToward(this.whiteDog.root.position, rc.x, rc.z);
    this.whiteDog.root.visible = true;

    this.plaqueGroup.visible = true;
    this.shardsGroup.visible = false;
    this.stinkBurstGroup.visible = false;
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
    this.blackDog.root.visible = false;
    this.whiteDog.root.visible = false;
    this.plaqueGroup.visible = false;
    this.shardsGroup.visible = false;
    this.stinkBurstGroup.visible = false;
    this.petalGroup.visible = false;

    for (const r of this.rabbits) {
      r.isInDojoRaidEvent = false;
      r.knockedDownTimer = 0;
      r.dizzy = 0;
      r.doll.setNoseFlowerVisible(false);
      // Ensure anyone inside the ring steps safely down onto ground beside the ring
      const dx = r.doll.root.position.x - this.ringCenter.x;
      const dz = r.doll.root.position.z - this.ringCenter.z;
      if (Math.abs(dx) < 2.25 && Math.abs(dz) < 2.25) {
        const outX = this.ringCenter.x + 3.1 + (Math.random() - 0.5) * 1.2;
        const outZ = this.ringCenter.z + 2.6 + (Math.random() - 0.5) * 1.2;
        r.doll.root.position.set(outX, getTerrainHeight(outX, outZ), outZ);
      }
      r.pauseTimer = 0.6 + Math.random() * 1.2;
    }
    this.spectators.length = 0;
  }

  private enterBeat(index: number): void {
    this.beatIndex = index;
    this.beatTimer = 0;

    const tr = t().dojoRaid;
    const line = tr.storyLines[Math.min(index, tr.storyLines.length - 1)];
    this.fullDialogueText = line ? line.text : '';
    this.revealedChars = 0;
    this.charAccum = 0;

    const beat = this.getCurrentBeat();
    const rc = this.ringCenter;

    if (beat === 'arrival') {
      this.blackDog.dialogueCloud.showTemporaryLine(tr.bubbles.blackArrival, 3.6);
      this.whiteDog.dialogueCloud.showTemporaryLine(tr.bubbles.whiteArrival, 3.6);
      if (this.thickFootTwin) {
        this.thickFootTwin.dialogueCloud.showTemporaryLine(tr.bubbles.twinAlert, 3.8);
      }
    } else if (beat === 'plaque') {
      this.whiteDog.dialogueCloud.showTemporaryLine(tr.bubbles.whitePlaque, 4.0);
    } else if (beat === 'blackDogEnter') {
      this.blackDog.dialogueCloud.showTemporaryLine(tr.bubbles.blackTaunt, 4.0);
    } else if (beat === 'barnabyStepUp') {
      if (this.barnaby) {
        this.barnaby.dialogueCloud.showTemporaryLine(tr.bubbles.barnabyBrave, 4.0);
      }
    } else if (beat === 'barnabyStinkKO') {
      this.triggeredStinkBlast = false;
      this.blackDog.dialogueCloud.showTemporaryLine(tr.bubbles.blackStinkAttack, 3.8);
    } else if (beat === 'thickFootEnter') {
      if (this.thickFootHero) {
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroEnter, 4.2);
      }
      if (this.thickFootTwin) {
        this.thickFootTwin.dialogueCloud.showTemporaryLine(tr.bubbles.twinCheer, 3.8);
      }
    } else if (beat === 'smashPlaque') {
      this.triggeredPlaqueSmash = false;
      if (this.thickFootHero) {
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroSmash, 3.6);
      }
    } else if (beat === 'noseFlower') {
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(true);
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroFlower, 4.2);
      }
      this.petalGroup.visible = true;
    } else if (beat === 'finalKO') {
      this.triggeredFinalImpact = false;
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(true);
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroFinish, 4.0);
      }
    } else if (beat === 'victory') {
      if (this.thickFootHero) {
        this.thickFootHero.doll.setNoseFlowerVisible(true);
        this.thickFootHero.dialogueCloud.showTemporaryLine(tr.bubbles.heroVictory, 4.6);
      }
      if (this.barnaby) {
        this.barnaby.dialogueCloud.showTemporaryLine(tr.bubbles.barnabyRecover, 4.4);
      }
      this.blackDog.dialogueCloud.showTemporaryLine(tr.bubbles.blackFlee, 3.6);
      this.whiteDog.dialogueCloud.showTemporaryLine(tr.bubbles.whiteFlee, 3.6);
      // Place defeated dogs stepping down to flee westward
      const fleeStartX = this.stageTopCenter.x - 1.8;
      this.blackDog.root.position.set(
        fleeStartX,
        getTerrainHeight(fleeStartX, rc.z - 0.8),
        rc.z - 0.8
      );
      this.whiteDog.root.position.set(
        fleeStartX - 0.6,
        getTerrainHeight(fleeStartX - 0.6, rc.z + 0.8),
        rc.z + 0.8
      );
    }
  }

  private triggerStinkBlast(): void {
    this.triggeredStinkBlast = true;
    this.cameraShake = 0.24;
    this.stinkBurstGroup.visible = true;

    const origin = this.blackDog.root.position;
    const target = this.barnaby ? this.barnaby.doll.root.position : this.ringCenter;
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
      const speed = 2.8 + Math.random() * 2.2;
      p.vel.set(
        dir.x * speed + (Math.random() - 0.5) * 1.2,
        0.5 + Math.random() * 1.1,
        dir.z * speed + (Math.random() - 0.5) * 1.2
      );
      p.life = 0;
      p.maxLife = 1.2 + Math.random() * 0.7;
      p.mat.opacity = 0.78;
    }

    if (this.barnaby) {
      this.barnaby.dialogueCloud.showTemporaryLine(t().dojoRaid.bubbles.barnabyKO, 4.4);
    }
  }

  private triggerPlaqueSmash(): void {
    this.triggeredPlaqueSmash = true;
    this.plaqueShattered = true;
    this.plaqueGroup.visible = false;
    this.shardsGroup.visible = true;
    this.cameraShake = 0.42;
    this.onImpactFlash();

    const plaqueWorldPos = new THREE.Vector3();
    this.whiteDog.plaqueAnchor.getWorldPosition(plaqueWorldPos);

    for (let i = 0; i < this.shards.length; i++) {
      const s = this.shards[i];
      s.mesh.position.copy(plaqueWorldPos);
      s.mesh.position.x += (Math.random() - 0.5) * 0.8;
      s.mesh.position.y += (Math.random() - 0.5) * 0.35;
      s.mesh.position.z += (Math.random() - 0.5) * 0.25;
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
    const blackStageX = st.x + 0.28;
    const blackStageZ = st.z - 0.68;
    const whiteStageX = st.x + 0.15;
    const whiteStageZ = st.z + 0.68;
    const blackRingSpotX = rc.x - 0.9;
    const blackRingSpotZ = rc.z - 0.15;

    if (beat === 'arrival') {
      // Both dogs stride proudly to the front edge of the championship terrace looking down at the ring!
      this.blackDog.root.position.set(
        THREE.MathUtils.lerp(st.x - 0.45, blackStageX, Math.min(1, this.beatTimer / 1.0)),
        st.y,
        blackStageZ
      );
      this.whiteDog.root.position.set(
        THREE.MathUtils.lerp(st.x - 0.55, whiteStageX, Math.min(1, this.beatTimer / 1.0)),
        st.y,
        whiteStageZ
      );
      this.blackDog.root.rotation.y = lerpAngle(
        this.blackDog.root.rotation.y,
        yawToward(this.blackDog.root.position, rc.x, rc.z),
        1 - Math.exp(-8 * dt)
      );
      this.whiteDog.root.rotation.y = lerpAngle(
        this.whiteDog.root.rotation.y,
        yawToward(this.whiteDog.root.position, rc.x, rc.z),
        1 - Math.exp(-8 * dt)
      );
      blackPose = this.beatTimer < 1.0 ? 'walk' : 'taunt';
      whitePose = this.beatTimer < 1.0 ? 'walk' : 'holdPlaque';
      blackStink = this.beatTimer < 1.0 ? 0.25 : 0.6;
    } else if (beat === 'plaque') {
      // White Dog hoists "兔亞病夫" high on the championship terrace while Black Dog taunts beside it!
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
      // Black Dog lunges forward slightly & unleashes stinky kick!
      const lunge = Math.sin(Math.min(1, this.beatTimer / 0.9) * Math.PI) * 0.45;
      this.blackDog.root.position.set(blackRingSpotX + lunge, rc.y, blackRingSpotZ);
      this.blackDog.root.rotation.y = yawToward(this.blackDog.root.position, rc.x + 0.9, rc.z);
      if (this.beatTimer < 1.15) {
        blackPose = 'stinkyKick';
        blackStink = 1.5;
        if (!this.triggeredStinkBlast && this.beatTimer >= 0.42) {
          this.triggerStinkBlast();
        }
      } else {
        blackPose = 'taunt';
        blackStink = 0.85;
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
    } else if (beat === 'smashPlaque') {
      this.blackDog.root.position.set(blackRingSpotX, rc.y, blackRingSpotZ);
      this.blackDog.root.rotation.y = yawToward(
        this.blackDog.root.position,
        this.whiteDog.root.position.x,
        this.whiteDog.root.position.z
      );
      blackPose = this.plaqueShattered ? 'shocked' : 'idle';
      blackStink = 0.35;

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
    } else if (beat === 'noseFlower') {
      // Black Dog tries a stinky kick in vain, while White Dog watches nervously
      this.blackDog.root.position.set(blackRingSpotX, rc.y, blackRingSpotZ);
      this.blackDog.root.rotation.y = yawToward(this.blackDog.root.position, rc.x + 0.9, rc.z);
      blackPose = this.beatTimer > 1.1 && this.beatTimer < 2.2 ? 'stinkyKick' : 'taunt';
      blackStink = 1.25;
      whitePose = 'shocked';
    } else if (beat === 'finalKO') {
      if (!this.triggeredFinalImpact && this.beatTimer >= 1.1) {
        this.triggerFinalImpact();
      }
      if (this.triggeredFinalImpact) {
        const fly = Math.min(1, (this.beatTimer - 1.1) / 0.5);
        const bx = blackRingSpotX - fly * 0.65;
        const by = rc.y + Math.sin(fly * Math.PI) * 0.55;
        this.blackDog.root.position.set(bx, by, blackRingSpotZ + fly * 0.25);
        blackPose = 'knockedDown';
        blackStink = 0.0;
      } else {
        this.blackDog.root.position.set(blackRingSpotX, rc.y, blackRingSpotZ);
        this.blackDog.root.rotation.y = yawToward(this.blackDog.root.position, rc.x + 0.85, rc.z);
        blackPose = 'stinkyKick';
        blackStink = 1.0;
      }
      whitePose = 'shocked';
    } else if (beat === 'victory') {
      // Both dogs scramble away fleeing westward!
      this.stepDogToward(this.blackDog, rc.x - 15.5, rc.z - 2.0, dt, 4.8);
      this.stepDogToward(this.whiteDog, rc.x - 16.5, rc.z + 1.5, dt, 4.9);
      blackPose = 'flee';
      whitePose = 'flee';
      blackStink = 0;
    }

    this.blackDog.update({ dt, elapsed, pose: blackPose, moveSpeed: 3.4, stinkIntensity: blackStink });
    this.whiteDog.update({ dt, elapsed, pose: whitePose, moveSpeed: 3.2, stinkIntensity: 0 });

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

    // --- 5. COMPUTE DRAMATIC "大場面過關" CINEMATIC CAMERA & FOV ---
    return this.computeCameraDirective(beat, elapsed);
  }

  /** Updates each village rabbit participating in the Dojo Raid event (hero, 巨B, and cheering crowd). */
  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    const beat = this.getCurrentBeat();
    const rc = this.ringCenter;

    // --- A. 巨B (Barnaby): Steps up to keep order, gets stink-KO'd, recovers at victory ---
    if (actor === this.barnaby) {
      let speed = 0;
      let kungfu: KungFuPose = 'none';
      let knockedDown = false;
      let dizzy = 0;
      let expression: RabbitExpression = 'neutral';

      const ringBarnabyX = rc.x + 0.9;
      const ringBarnabyZ = rc.z + 0.1;

      if (beat === 'arrival' || beat === 'plaque' || beat === 'blackDogEnter') {
        const waitX = rc.x + 3.3;
        const waitZ = rc.z + 1.5;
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
        const startX = rc.x + 3.3;
        const startZ = rc.z + 1.5;
        const startY = getTerrainHeight(startX, startZ);
        actor.doll.root.position.set(
          THREE.MathUtils.lerp(startX, ringBarnabyX, p),
          THREE.MathUtils.lerp(startY, rc.y, p) + Math.sin(p * Math.PI) * 1.15,
          THREE.MathUtils.lerp(startZ, ringBarnabyZ, p)
        );
        actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 0.9, rc.z);
        kungfu = p < 1 ? 'stance' : 'punch';
        expression = 'angry';
      } else if (beat === 'barnabyStinkKO') {
        if (this.beatTimer < 0.72) {
          actor.doll.root.position.set(ringBarnabyX, rc.y, ringBarnabyZ);
          actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 0.9, rc.z);
          kungfu = 'stance';
          dizzy = this.beatTimer > 0.42 ? 0.7 : 0;
          expression = this.beatTimer > 0.42 ? 'surprised' : 'angry';
        } else {
          // Stagger back and flop down knocked out by the stink!
          const fall = Math.min(1, (this.beatTimer - 0.72) / 0.45);
          actor.doll.root.position.set(ringBarnabyX + fall * 0.45, rc.y, ringBarnabyZ + fall * 0.25);
          knockedDown = true;
          dizzy = 1.0;
          expression = 'sleepy';
        }
      } else if (
        beat === 'thickFootEnter' ||
        beat === 'smashPlaque' ||
        beat === 'noseFlower' ||
        beat === 'finalKO'
      ) {
        // Still KO'd at the east edge of the ring until victory
        actor.doll.root.position.set(ringBarnabyX + 0.55, rc.y, ringBarnabyZ + 0.55);
        knockedDown = true;
        dizzy = 0.85;
        expression = 'sleepy';
      } else if (beat === 'victory') {
        // Wakes up groggily and cheers for 粗腳兔!
        actor.doll.root.position.set(ringBarnabyX + 0.55, rc.y, ringBarnabyZ + 0.55);
        actor.doll.root.rotation.y = lerpAngle(
          actor.doll.root.rotation.y,
          yawToward(actor.doll.root.position, rc.x, rc.z),
          1 - Math.exp(-8 * dt)
        );
        knockedDown = false;
        dizzy = Math.max(0, 0.5 - this.beatTimer * 0.2);
        expression = 'happy';
        actor.doll.root.position.y = rc.y + Math.abs(Math.sin(elapsed * 6.5)) * 0.22;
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
        knockedDown,
        dizzy,
        expression,
      });
      return;
    }

    // --- B. 白色粗腳兔 (Hero): Enters, flying-kicks plaque, nose flower, KOs Black Dog! ---
    if (actor === this.thickFootHero) {
      let speed = 0;
      let kungfu: KungFuPose = 'none';
      let expression: RabbitExpression = 'angry';

      const heroRingSpotX = rc.x + 0.65;
      const heroRingSpotZ = rc.z - 0.15;

      if (
        beat === 'arrival' ||
        beat === 'plaque' ||
        beat === 'blackDogEnter' ||
        beat === 'barnabyStepUp' ||
        beat === 'barnabyStinkKO'
      ) {
        const waitX = rc.x + 3.6;
        const waitZ = rc.z - 2.3;
        const arrived = this.stepRabbitSpot(actor, waitX, waitZ, dt, 3.6);
        speed = arrived ? 0 : 3.6;
        if (arrived) {
          actor.doll.root.rotation.y = lerpAngle(
            actor.doll.root.rotation.y,
            yawToward(actor.doll.root.position, rc.x - 1.0, rc.z),
            1 - Math.exp(-8 * dt)
          );
          kungfu = 'stance';
        }
      } else if (beat === 'thickFootEnter') {
        // Charge around to face White Dog & the "兔亞病夫" plaque!
        const chargeX = rc.x - 1.25;
        const chargeZ = rc.z + 2.55;
        const arrived = this.stepRabbitSpot(actor, chargeX, chargeZ, dt, 4.8);
        speed = arrived ? 0 : 4.8;
        actor.doll.root.rotation.y = lerpAngle(
          actor.doll.root.rotation.y,
          yawToward(actor.doll.root.position, this.whiteDog.root.position.x, this.whiteDog.root.position.z),
          1 - Math.exp(-10 * dt)
        );
        kungfu = arrived ? 'stance' : 'none';
      } else if (beat === 'smashPlaque') {
        // EPIC SOARING FLYING KICK UP TO THE CHAMPIONSHIP TERRACE to shatter "兔亞病夫"!
        const st = this.stageTopCenter;
        const startX = rc.x - 1.25;
        const startZ = rc.z + 2.55;
        const strikeX = st.x + 0.95;
        const strikeZ = st.z + 0.72;
        const startY = getTerrainHeight(startX, startZ);
        const strikeY = st.y + 0.35;

        if (this.beatTimer < 0.92) {
          const p = Math.min(1, this.beatTimer / 0.6);
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(startX, strikeX, p),
            THREE.MathUtils.lerp(startY, strikeY, p) + Math.sin(p * Math.PI) * 0.65,
            THREE.MathUtils.lerp(startZ, strikeZ, p)
          );
          actor.doll.root.rotation.y = yawToward(
            actor.doll.root.position,
            this.whiteDog.root.position.x,
            this.whiteDog.root.position.z
          );
          kungfu = 'flyingKick';
        } else {
          // Graceful martial-arts landing down beside the ring
          const landX = rc.x - 2.05;
          const landZ = rc.z + 1.95;
          actor.doll.root.position.set(landX, getTerrainHeight(landX, landZ), landZ);
          actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 0.9, rc.z);
          kungfu = 'stance';
        }
      } else if (beat === 'noseFlower') {
        // Vault onto the ring with the fragrant flower proudly on the nose!
        const p = Math.min(1, this.beatTimer / 0.8);
        const startX = rc.x - 2.1;
        const startZ = rc.z + 1.85;
        const startY = getTerrainHeight(startX, startZ);
        actor.doll.root.position.set(
          THREE.MathUtils.lerp(startX, heroRingSpotX, p),
          THREE.MathUtils.lerp(startY, rc.y, p) + Math.sin(p * Math.PI) * 1.1,
          THREE.MathUtils.lerp(startZ, heroRingSpotZ, p)
        );
        actor.doll.root.rotation.y = yawToward(actor.doll.root.position, rc.x - 0.9, rc.z);
        kungfu = 'stance';
        expression = 'happy';
      } else if (beat === 'finalKO') {
        // Flurry of kicks & finishing flying kick to KO Black Dog!
        const bdPos = this.blackDog.root.position;
        actor.doll.root.rotation.y = yawToward(actor.doll.root.position, bdPos.x, bdPos.z);

        if (this.beatTimer < 0.7) {
          const rush = Math.min(1, this.beatTimer / 0.55);
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(heroRingSpotX, rc.x - 0.1, rush),
            rc.y,
            heroRingSpotZ
          );
          kungfu = this.beatTimer < 0.35 ? 'kick' : 'punch';
        } else if (this.beatTimer < 1.35) {
          const p = (this.beatTimer - 0.7) / 0.65;
          actor.doll.root.position.set(
            THREE.MathUtils.lerp(rc.x - 0.1, rc.x - 0.45, Math.sin(p * Math.PI)),
            rc.y + Math.sin(p * Math.PI) * 0.95,
            heroRingSpotZ
          );
          kungfu = 'flyingKick';
        } else {
          actor.doll.root.position.set(rc.x + 0.15, rc.y, heroRingSpotZ);
          kungfu = 'stance';
          expression = 'happy';
        }
      } else if (beat === 'victory') {
        // Triumphant center-ring victory pose!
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
        kungfu = 'stance';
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
        expression,
      });
      return;
    }

    // --- C. ALL OTHER VILLAGERS: Sprint over to surround the boxing ring & react! ---
    const slot = this.spectators.find((s) => s.actor === actor);
    if (!slot) {
      return;
    }

    const arrived = this.stepRabbitSpot(actor, slot.targetPos.x, slot.targetPos.z, dt, 4.4);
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
      slot.cheerCooldown -= dt;
      if (slot.cheerCooldown <= 0 && !actor.dialogueCloud.isVisiblyShowing()) {
        const pool = isCheering
          ? t().dojoRaid.crowdCheerLines
          : isGasping
          ? t().dojoRaid.crowdGaspLines
          : t().dojoRaid.crowdArriveLines;
        if (Math.random() < 0.28 && pool.length > 0) {
          const line = pool[Math.floor(Math.random() * pool.length)];
          actor.dialogueCloud.showTemporaryLine(line, 2.4);
        }
        slot.cheerCooldown = 2.6 + Math.random() * 3.0;
      }
    }

    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: arrived ? 0 : 4.4,
      maxSpeed: 4.5,
      verticalVelocity: 0,
      isGrounded: true,
      justLanded: false,
      kungfu,
      expression,
    });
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
    if (dist < 0.24) return true;
    stepRabbitTowardTarget(actor, tx, tz, speed, dt, 8.5, this.colliders, 0.45);
    resolveCircleCollisions(pos, 0.45, this.colliders);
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
      // Wide epic sweeping crane shot showing whole village rushing to surround the ring & championship terrace!
      const orbit = 0.25 + Math.sin(this.beatTimer * 0.25) * 0.28;
      this.camPos.set(rc.x - 1.2 + Math.sin(orbit) * 11.2, rc.y + 5.2, rc.z + Math.cos(orbit) * 11.2);
      this.camLookAt.set(rc.x - 1.8, rc.y + 1.6, rc.z);
      fovScale = 1.12;
      smoothSpeed = 2.4;
    } else if (beat === 'plaque') {
      // Dramatic low-angle close-up looking UP at Black & White dogs on the West championship terrace holding "兔亞病夫"!
      const st = this.stageTopCenter;
      this.camPos.set(st.x + 3.4, st.y - 0.15, st.z + 2.9);
      this.camLookAt.set(st.x, st.y + 1.15, st.z + 0.25);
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
      // Punchy zoom-in on the stinky-foot blast & 巨B getting KO'd!
      const zoom = Math.min(1, this.beatTimer / 1.2) * 0.9;
      this.camPos.set(rc.x + 1.2 - zoom * 0.4, rc.y + 1.65, rc.z + 5.0 - zoom);
      this.camLookAt.set(rc.x + 0.35, rc.y + 0.85, rc.z + 0.1);
      fovScale = 0.68;
      smoothSpeed = 4.2;
    } else if (beat === 'thickFootEnter') {
      // Hero entrance tracking 白色粗腳兔 charging in!
      const hp = this.thickFootHero ? this.thickFootHero.doll.root.position : rc;
      this.camPos.set(hp.x + 2.4, hp.y + 1.65, hp.z + 4.6);
      this.camLookAt.set(hp.x - 0.8, hp.y + 0.9, hp.z - 0.2);
      fovScale = 0.8;
      smoothSpeed = 3.6;
    } else if (beat === 'smashPlaque') {
      // EPIC low-angle impact FOV looking up at the soaring flying kick shattering "兔亞病夫" on the championship terrace!
      const st = this.stageTopCenter;
      this.camPos.set(st.x + 3.1, st.y - 0.2, st.z + 4.0);
      this.camLookAt.set(st.x + 0.35, st.y + 1.1, st.z + 0.55);
      fovScale = 0.66;
      smoothSpeed = 5.0;
    } else if (beat === 'noseFlower') {
      // Comedic-heroic tight close-up on 粗腳兔's flower-plugged nose!
      const hp = this.thickFootHero ? this.thickFootHero.doll.root.position : rc;
      this.camPos.set(hp.x - 1.55, hp.y + 1.32, hp.z + 2.35);
      this.camLookAt.set(hp.x, hp.y + 1.05, hp.z);
      fovScale = 0.6;
      smoothSpeed = 4.0;
    } else if (beat === 'finalKO') {
      // Dynamic orbiting kung-fu showdown FOV!
      const ang = -0.2 - this.beatTimer * 0.42;
      this.camPos.set(rc.x + Math.sin(ang) * 4.8, rc.y + 1.55, rc.z + Math.cos(ang) * 4.8);
      this.camLookAt.set(rc.x - 0.2, rc.y + 0.95, rc.z);
      fovScale = 0.72;
      smoothSpeed = 4.4;
    } else {
      // Grand celebratory crane FOV pulling up over the cheering village!
      const ang = 0.15 + elapsed * 0.22;
      this.camPos.set(rc.x + Math.sin(ang) * 8.6, rc.y + 4.1, rc.z + Math.cos(ang) * 8.6);
      this.camLookAt.set(rc.x, rc.y + 0.85, rc.z);
      fovScale = 1.06;
      smoothSpeed = 2.4;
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
