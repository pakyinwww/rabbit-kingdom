import * as THREE from 'three';
import { t } from '../i18n/translations';
import { type CircleCollider } from '../world/CottageVillage';
import { getTerrainHeight } from '../world/terrain';
import { getLondonEyeFloorHeight } from '../world/LondonEyeWheel';
import { getBalloonFieldFloorHeight } from '../world/HotAirBalloonField';
import { RABBIT_HOME_SPEC_BY_ID } from '../world/rabbitHomesData';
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

export type BalloonFireworkPhase = 'idle' | 'walking' | 'preparing' | 'launching' | 'celebrating';

export interface BalloonFireworkUpdateContext {
  isNight: boolean;
  playerOnBalloon: boolean;
  balloonWorldPos: THREE.Vector3;
  balloonAltitude: number;
  activeActor: RabbitActor;
  isBusyGlobal: boolean;
  canStartForActor: (actor: RabbitActor) => boolean;
  onCancelOtherRoutines?: (actor: RabbitActor) => void;
  playLaunchSfx: (volumeScale: number) => void;
  playBurstSfx: (volumeScale: number) => void;
}

interface FireworkRocket {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  burstAlt: number;
  trailTimer: number;
  palette: readonly [number, number, number];
  pattern: 'chrysanthemum' | 'ring' | 'willow' | 'rainbow' | 'heart' | 'iLoveU';
}

interface FireworkSpark {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  baseScale: number;
  gravity: number;
  drag: number;
  twinklePhase: number;
  color: THREE.Color;
}

interface BurstFlash {
  active: boolean;
  pos: THREE.Vector3;
  age: number;
  maxAge: number;
  maxRadius: number;
  color: THREE.Color;
}

const TOWN_CENTER_X = 0.0;
const TOWN_CENTER_Z = 0.0;
/** Stand spot in the open village central plaza (clear of signpost & wooden bench). */
const LAUNCH_SPOT_X = 0.4;
const LAUNCH_SPOT_Z = 0.3;

/** Trigger when the player's hot air balloon approaches the Thick-Foot Twins' Dojo (武館) along the Ring Road. */
const DOJO_HOME_SPEC = RABBIT_HOME_SPEC_BY_ID.thickFootDojo;
const DOJO_TRIGGER_X = DOJO_HOME_SPEC?.x ?? -38.7;
const DOJO_TRIGGER_Z = DOJO_HOME_SPEC?.z ?? -56.4;
const TRIGGER_RADIUS = 26.0;
const RESET_PASS_RADIUS = 42.0;
const MIN_BALLOON_ALT = 7.5;

/** Rabbits who should never be pulled away to launch balloon fireworks (結B, 婚B, 聖誕兔, Say my name). */
const EXCLUDED_LAUNCHER_IDS = new Set(['groom', 'bride', 'noel', 'chloe']);

const MAX_ROCKETS = 18;
const MAX_SPARKS = 1200;
const MAX_FLASHES = 28;
const PREP_DURATION = 3.9;

const FIREWORK_PALETTES: readonly (readonly [number, number, number])[] = [
  [0xffd166, 0xff9f1c, 0xfff8d6], // Warm Gold & Champagne
  [0xff4d8d, 0xff99c8, 0xfff0f6], // Rose Pink & Sakura
  [0x38bdf8, 0x90e0ef, 0xffffff], // Sky Cyan & Starlight
  [0x52e596, 0xb8f7d4, 0xffe66d], // Mint Emerald & Lemon
  [0xc77dff, 0xff9f68, 0xfff0f5], // Lavender & Sunset Peach
  [0xff595e, 0xffca3a, 0x8ac926], // Festive Rainbow
  [0xff66b3, 0xffd166, 0x72efdd], // Pastel Carnival
];

const PATTERNS: readonly FireworkRocket['pattern'][] = [
  'chrysanthemum',
  'heart',
  'ring',
  'willow',
  'rainbow',
  'chrysanthemum',
];

function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)] ?? '';
}

/**
 * Coordinates the town-center firework celebration when the player rides a hot air balloon
 * near the dojo (武館) along the Ring Road at night:
 * - Prefers 訓覺兔 (`bluebell`); if he is busy (or is the player), delegates to the nearest free rabbit.
 * - Continuously launches colorful 3D fireworks for 5–10 seconds from the village center plaza!
 */
export class BalloonFireworkEvent {
  private readonly rabbits: RabbitActor[];
  private readonly sleepy: RabbitActor | null;
  private readonly colliders: CircleCollider[];

  private phase: BalloonFireworkPhase = 'idle';
  private launcher: RabbitActor | null = null;
  private phaseTimer = 0;
  private walkTimer = 0;
  private nextRocketTimer = 0;
  private lineTimer = 0;
  private spectatorLineTimer = 0;
  private hopPhase = 0;
  private riderReacted = false;
  private prepAnnounced = false;
  private playerCloudTimer = 0;
  private justFinished = false;

  // Pass tracking so it fires once per town-center pass, then re-arms after leaving or re-boarding
  private triggeredThisPass = false;
  private cooldown = 0;
  private tubeCursor = 0;

  private readonly lastBalloonPos = new THREE.Vector3();
  private readonly standTarget = new THREE.Vector3(LAUNCH_SPOT_X, 0, LAUNCH_SPOT_Z);
  private readonly crateWorldPos = new THREE.Vector3();
  private readonly prepStartPos = new THREE.Vector3();
  private prepYaw = 0;
  private fuseSparkEmitTimer = 0;

  // 3D Props & Pooled Instanced Particle Meshes (zero per-frame allocations!)
  private readonly root = new THREE.Group();
  private readonly crateGroup: THREE.Group;
  private fusePivot!: THREE.Group;
  private fuseSparkMesh!: THREE.Mesh;
  private readonly lighterGroup: THREE.Group;
  private lighterFlameMesh!: THREE.Mesh;
  private readonly tubeMuzzles: THREE.Vector3[] = [
    new THREE.Vector3(-0.14, 0.56, 0),
    new THREE.Vector3(0, 0.6, 0),
    new THREE.Vector3(0.14, 0.56, 0),
  ];

  private readonly rockets: FireworkRocket[] = [];
  private readonly sparks: FireworkSpark[] = [];
  private readonly flashes: BurstFlash[] = [];

  private readonly rocketMesh: THREE.InstancedMesh;
  private readonly sparkMesh: THREE.InstancedMesh;
  private readonly flashMesh: THREE.InstancedMesh;

  private readonly tmpMatrix = new THREE.Matrix4();
  private readonly tmpScale = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpColor = new THREE.Color();
  private readonly zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

  constructor(
    scene: THREE.Scene,
    rabbits: RabbitActor[],
    colliders: CircleCollider[]
  ) {
    this.rabbits = rabbits;
    this.sleepy = rabbits.find((r) => r.doll.config.id === 'bluebell') ?? null;
    this.colliders = colliders;

    scene.add(this.root);

    // 1. Cute festive red & gold firework mortar crate + fuse & handheld lighter
    this.crateGroup = this.buildFireworkCrate();
    this.crateGroup.visible = false;
    this.root.add(this.crateGroup);

    this.lighterGroup = this.buildLighterProp();
    this.lighterGroup.visible = false;
    this.root.add(this.lighterGroup);

    // 2. Pooled InstancedMeshes for ascending rockets, bursting sparks, and glowing flash halos
    const rocketGeo = new THREE.SphereGeometry(0.34, 8, 6);
    const rocketMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    });
    this.rocketMesh = new THREE.InstancedMesh(rocketGeo, rocketMat, MAX_ROCKETS);
    this.rocketMesh.frustumCulled = false;
    this.rocketMesh.count = 0;
    this.root.add(this.rocketMesh);

    const sparkGeo = new THREE.OctahedronGeometry(0.42, 0);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    });
    this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_SPARKS);
    this.sparkMesh.frustumCulled = false;
    this.sparkMesh.count = 0;
    this.root.add(this.sparkMesh);

    const flashGeo = new THREE.SphereGeometry(1.0, 12, 10);
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    this.flashMesh = new THREE.InstancedMesh(flashGeo, flashMat, MAX_FLASHES);
    this.flashMesh.frustumCulled = false;
    this.flashMesh.count = 0;
    this.root.add(this.flashMesh);

    // Initialize particle pools
    for (let i = 0; i < MAX_ROCKETS; i++) {
      this.rockets.push({
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        age: 0,
        maxAge: 1,
        burstAlt: 18,
        trailTimer: 0,
        palette: FIREWORK_PALETTES[0],
        pattern: 'chrysanthemum',
      });
      this.rocketMesh.setMatrixAt(i, this.zeroMatrix);
      this.rocketMesh.setColorAt(i, this.tmpColor.setHex(0xffe082));
    }

    for (let i = 0; i < MAX_SPARKS; i++) {
      this.sparks.push({
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        age: 0,
        maxAge: 1,
        baseScale: 1,
        gravity: -4.2,
        drag: 1.9,
        twinklePhase: 0,
        color: new THREE.Color(0xffffff),
      });
      this.sparkMesh.setMatrixAt(i, this.zeroMatrix);
      this.sparkMesh.setColorAt(i, this.tmpColor.setHex(0xffffff));
    }

    for (let i = 0; i < MAX_FLASHES; i++) {
      this.flashes.push({
        active: false,
        pos: new THREE.Vector3(),
        age: 0,
        maxAge: 0.28,
        maxRadius: 1.6,
        color: new THREE.Color(0xffffff),
      });
      this.flashMesh.setMatrixAt(i, this.zeroMatrix);
      this.flashMesh.setColorAt(i, this.tmpColor.setHex(0xffffff));
    }
  }

  private buildFireworkCrate(): THREE.Group {
    const g = new THREE.Group();
    const boxMat = new THREE.MeshStandardMaterial({
      color: '#c92a3e',
      roughness: 0.65,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#f4c44e',
      roughness: 0.42,
      metalness: 0.25,
    });
    const tubeMat = new THREE.MeshStandardMaterial({
      color: '#4a2038',
      roughness: 0.6,
    });

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.4), boxMat);
    box.position.y = 0.17;
    g.add(box);

    const band = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.42), trimMat);
    band.position.y = 0.24;
    g.add(band);

    const tubeGeo = new THREE.CylinderGeometry(0.055, 0.062, 0.42, 8);
    const tubeConfigs: Array<[number, number]> = [
      [-0.14, 0.14],
      [0, 0],
      [0.14, -0.14],
    ];
    for (const [tx, rz] of tubeConfigs) {
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      tube.position.set(tx, 0.36, 0);
      tube.rotation.z = rz;
      g.add(tube);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 6, 12), trimMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(tx - Math.sin(rz) * 0.18, 0.55, 0);
      g.add(collar);
    }

    // Fuse cord (藥引) extending from the back of the crate toward the rabbit so it visibly burns down!
    this.fusePivot = new THREE.Group();
    this.fusePivot.position.set(0.06, 0.24, -0.2);
    g.add(this.fusePivot);

    const fuseMat = new THREE.MeshStandardMaterial({
      color: '#e8dcc0',
      roughness: 0.9,
    });
    const fuseCord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6), fuseMat);
    fuseCord.rotation.x = Math.PI / 2;
    fuseCord.position.set(0, -0.02, -0.17);
    this.fusePivot.add(fuseCord);

    const fuseSparkMat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      toneMapped: false,
    });
    this.fuseSparkMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), fuseSparkMat);
    this.fuseSparkMesh.position.set(0.06, 0.22, -0.54);
    this.fuseSparkMesh.visible = false;
    g.add(this.fuseSparkMesh);

    return g;
  }

  private buildLighterProp(): THREE.Group {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.35 });
    const metalMat = new THREE.MeshStandardMaterial({
      color: '#d8dde6',
      roughness: 0.3,
      metalness: 0.65,
    });
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xffbe3b,
      toneMapped: false,
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.03), bodyMat);
    g.add(body);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.032, 0.032), metalMat);
    cap.position.y = 0.068;
    g.add(cap);

    this.lighterFlameMesh = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.095, 7), flameMat);
    this.lighterFlameMesh.position.y = 0.13;
    g.add(this.lighterFlameMesh);
    return g;
  }

  public isActive(): boolean {
    return this.phase !== 'idle';
  }

  public getPhase(): BalloonFireworkPhase {
    return this.phase;
  }

  /** Copies the assigned firework launcher rabbit's world position into `out`, returning false if none. */
  public getLauncherWorldPosition(out: THREE.Vector3): boolean {
    if (!this.launcher || this.phase === 'idle') return false;
    out.copy(this.launcher.doll.root.position);
    return true;
  }

  /** Returns the localized display name of the assigned firework launcher rabbit, or null if idle. */
  public getLauncherDisplayName(): string | null {
    if (!this.launcher || this.phase === 'idle') return null;
    return this.getLauncherName(this.launcher);
  }

  /** True whenever fireworks are actively launching or bursting in the sky. */
  public isFireworksVisible(): boolean {
    return (
      this.phase === 'launching' ||
      this.rocketMesh.count > 0 ||
      this.sparkMesh.count > 0
    );
  }

  /** World center of the town-center firework show. */
  public getFireworkCenter(out: THREE.Vector3): THREE.Vector3 {
    return out.set(
      this.crateGroup.visible ? this.crateWorldPos.x : TOWN_CENTER_X,
      Math.max(18, this.lastBalloonPos.y),
      this.crateGroup.visible ? this.crateWorldPos.z : TOWN_CENTER_Z
    );
  }

  public isActiveFor(actor: RabbitActor): boolean {
    return this.phase !== 'idle' && this.launcher === actor;
  }

  /** True while the player's own balloon reaction / curiosity cloud should stay visible. */
  public isShowingPlayerCloud(): boolean {
    return this.playerCloudTimer > 0;
  }

  /** Returns true once on the frame a firework show finishes celebrating. */
  public consumeJustFinished(): boolean {
    if (!this.justFinished) return false;
    this.justFinished = false;
    return true;
  }

  public cancel(actor?: RabbitActor): void {
    if (actor && this.launcher !== actor) return;
    if (this.phase === 'launching' || this.phase === 'celebrating') {
      this.justFinished = true;
    }
    if (this.launcher) {
      this.launcher.isLaunchingFireworks = false;
      this.launcher = null;
    }
    this.phase = 'idle';
    this.phaseTimer = 0;
    this.walkTimer = 0;
    this.prepAnnounced = false;
    this.crateGroup.visible = false;
    this.lighterGroup.visible = false;
    this.fuseSparkMesh.visible = false;
  }

  private pickLauncherRabbit(
    activeActor: RabbitActor,
    canStart: (actor: RabbitActor) => boolean
  ): RabbitActor | null {
    // 1. Prioritize 訓覺兔 (bluebell) if he is eligible and not the player!
    if (
      this.sleepy &&
      this.sleepy !== activeActor &&
      !EXCLUDED_LAUNCHER_IDS.has(this.sleepy.doll.config.id) &&
      canStart(this.sleepy)
    ) {
      return this.sleepy;
    }
    // 2. Otherwise pick the closest eligible rabbit to the Town Center plaza!
    let best: RabbitActor | null = null;
    let bestDistSq = Infinity;
    for (const r of this.rabbits) {
      if (r === activeActor || r === this.sleepy) continue;
      if (EXCLUDED_LAUNCHER_IDS.has(r.doll.config.id)) continue;
      if (!canStart(r)) continue;
      const dx = r.doll.root.position.x - TOWN_CENTER_X;
      const dz = r.doll.root.position.z - TOWN_CENTER_Z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = r;
      }
    }
    return best;
  }

  private getLauncherName(actor: RabbitActor): string {
    return t().rabbitNames[actor.doll.config.id] ?? actor.doll.config.name;
  }

  private announceLauncherToSpectators(
    launcher: RabbitActor,
    activeActor: RabbitActor,
    maxSpeakers = 2
  ): void {
    const tr = t().balloon;
    const launcherName = this.getLauncherName(launcher);
    const refX = this.crateGroup.visible ? this.crateWorldPos.x : TOWN_CENTER_X;
    const refZ = this.crateGroup.visible ? this.crateWorldPos.z : TOWN_CENTER_Z;

    const candidates: Array<{ actor: RabbitActor; distSq: number }> = [];
    for (const r of this.rabbits) {
      if (r === launcher || r === activeActor) continue;
      if (!r.doll.root.visible || r.knockedDownTimer > 0) continue;
      // Only ground rabbits below the balloon (exclude high-altitude balloon riders)
      if (r.doll.root.position.y > 6.0) continue;
      const dx = r.doll.root.position.x - refX;
      const dz = r.doll.root.position.z - refZ;
      const dSq = dx * dx + dz * dz;
      if (dSq <= 42.0 * 42.0) {
        candidates.push({ actor: r, distSq: dSq });
      }
    }

    candidates.sort((a, b) => a.distSq - b.distSq);
    const count = Math.min(maxSpeakers, candidates.length);
    for (let i = 0; i < count; i++) {
      const line = pickLine(tr.fireworkSpectatorLines).replace(/\{name\}/g, launcherName);
      candidates[i].actor.dialogueCloud.showTemporaryLine(line, 4.0);
    }
  }

  private announcePrepToCharacters(
    launcher: RabbitActor,
    ctx: BalloonFireworkUpdateContext
  ): void {
    const tr = t().balloon;
    const launcherName = this.getLauncherName(launcher);
    const makeLine = () => pickLine(tr.fireworkPrepLines).replace(/\{name\}/g, launcherName);

    // 1. Player riding the hot air balloon wonders what the rabbit is doing!
    if (ctx.playerOnBalloon) {
      ctx.activeActor.dialogueCloud.showTemporaryLine(makeLine(), 3.6);
      this.playerCloudTimer = Math.max(this.playerCloudTimer, 3.8);
    }

    // 2. Companion NPC rabbits riding in the balloon basket also ask!
    let balloonAskCount = 0;
    for (const r of this.rabbits) {
      if (r === launcher || r === ctx.activeActor) continue;
      if (!r.doll.root.visible || r.knockedDownTimer > 0) continue;
      if (r.doll.root.position.distanceToSquared(ctx.balloonWorldPos) <= 10.0 * 10.0) {
        r.dialogueCloud.showTemporaryLine(makeLine(), 3.6);
        balloonAskCount++;
        if (balloonAskCount >= 2) break;
      }
    }

    // 3. Nearby ground rabbits around the town center ask what the rabbit is doing!
    const groundCandidates: Array<{ actor: RabbitActor; distSq: number }> = [];
    for (const r of this.rabbits) {
      if (r === launcher || r === ctx.activeActor) continue;
      if (!r.doll.root.visible || r.knockedDownTimer > 0) continue;
      if (r.doll.root.position.y > 6.0) continue;
      const dx = r.doll.root.position.x - TOWN_CENTER_X;
      const dz = r.doll.root.position.z - TOWN_CENTER_Z;
      const dSq = dx * dx + dz * dz;
      if (dSq <= 42.0 * 42.0) {
        groundCandidates.push({ actor: r, distSq: dSq });
      }
    }
    groundCandidates.sort((a, b) => a.distSq - b.distSq);
    const groundCount = Math.min(3, groundCandidates.length);
    for (let i = 0; i < groundCount; i++) {
      groundCandidates[i].actor.dialogueCloud.showTemporaryLine(makeLine(), 3.6);
    }
  }

  private beginPreparingPhase(
    ctx: BalloonFireworkUpdateContext,
    elapsed: number
  ): void {
    if (!this.launcher) return;
    this.phase = 'preparing';
    this.phaseTimer = PREP_DURATION;
    this.hopPhase = elapsed;
    this.fuseSparkEmitTimer = 0;

    const actor = this.launcher;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;

    // Face toward the hot air balloon and compute where the crate will be set down
    const toBx = this.lastBalloonPos.x - actor.doll.root.position.x;
    const toBz = this.lastBalloonPos.z - actor.doll.root.position.z;
    const yaw = Math.hypot(toBx, toBz) > 0.1 ? Math.atan2(toBx, toBz) : 0;
    actor.doll.root.rotation.y = yaw;
    this.prepYaw = yaw;
    this.prepStartPos.copy(actor.doll.root.position);

    const cx = actor.doll.root.position.x + Math.sin(yaw) * 0.82;
    const cz = actor.doll.root.position.z + Math.cos(yaw) * 0.82;
    const cy = getTerrainHeight(cx, cz);
    this.crateWorldPos.set(cx, cy, cz);
    this.crateGroup.rotation.y = yaw;
    this.crateGroup.visible = true;
    this.fusePivot.visible = true;
    this.fusePivot.scale.set(1, 1, 1);
    this.fuseSparkMesh.visible = false;
    this.lighterGroup.visible = false;

    if (!this.prepAnnounced) {
      this.prepAnnounced = true;
      this.announcePrepToCharacters(actor, ctx);
    }
  }

  private beginLaunchingPhase(
    ctx: BalloonFireworkUpdateContext,
    elapsed: number
  ): void {
    if (!this.launcher) return;
    this.phase = 'launching';
    // Continuously launch fireworks for 5–10 seconds (randomized 5.8s – 9.4s)
    this.phaseTimer = 5.8 + Math.random() * 3.6;
    this.nextRocketTimer = 0.08;
    this.lineTimer = 2.8 + Math.random() * 1.2;
    this.spectatorLineTimer = 3.6;
    this.hopPhase = elapsed;
    this.riderReacted = false;

    const actor = this.launcher;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;

    // Keep the firework mortar crate planted where it was set down, with fuse spent
    this.crateGroup.position.copy(this.crateWorldPos);
    this.crateGroup.rotation.y = this.prepYaw;
    this.crateGroup.visible = true;
    this.fusePivot.visible = false;
    this.fuseSparkMesh.visible = false;
    this.lighterGroup.visible = false;

    const tr = t().balloon;
    const launcherName = this.getLauncherName(actor);
    const lines = actor === this.sleepy ? tr.fireworkSleepyLines : tr.fireworkHelperLines;
    actor.dialogueCloud.showTemporaryLine(pickLine(lines), 3.4);

    // Spectators on the ground below the balloon call out which rabbit is launching the fireworks!
    this.announceLauncherToSpectators(actor, ctx.activeActor, 2);

    // Delighted reaction from the player in the balloon basket naming the launcher rabbit!
    if (ctx.playerOnBalloon && !this.riderReacted) {
      this.riderReacted = true;
      const riderLine = pickLine(tr.fireworkRiderLines).replace(/\{name\}/g, launcherName);
      ctx.activeActor.dialogueCloud.showTemporaryLine(riderLine, 4.0);
      this.playerCloudTimer = Math.max(this.playerCloudTimer, 4.2);
    }
  }

  private spawnRocket(
    playLaunchSfx: (volumeScale: number) => void,
    patternOverride?: FireworkRocket['pattern']
  ): void {
    let slot: FireworkRocket | null = null;
    for (const r of this.rockets) {
      if (!r.active) {
        slot = r;
        break;
      }
    }
    if (!slot) return;

    const muzzleLocal = this.tubeMuzzles[this.tubeCursor % this.tubeMuzzles.length];
    this.tubeCursor++;

    // Transform muzzle offset by crate yaw
    const cosY = Math.cos(this.crateGroup.rotation.y);
    const sinY = Math.sin(this.crateGroup.rotation.y);
    const startX = this.crateWorldPos.x + muzzleLocal.x * cosY + muzzleLocal.z * sinY;
    const startY = this.crateWorldPos.y + muzzleLocal.y;
    const startZ = this.crateWorldPos.z - muzzleLocal.x * sinY + muzzleLocal.z * cosY;

    const isFinale = patternOverride === 'iLoveU';

    // Aim bursts into the sky above the town center at balloon viewing altitude
    const targetAlt = isFinale
      ? THREE.MathUtils.clamp(Math.max(this.lastBalloonPos.y + 4.5, 24.0), 22.0, 34.0)
      : THREE.MathUtils.clamp(
          this.lastBalloonPos.y + (Math.random() * 9.0 - 1.5),
          19.0,
          33.0
        );
    const climbHeight = Math.max(10.0, targetAlt - startY);
    const flightTime = isFinale ? 0.96 : 0.76 + Math.random() * 0.34;

    // Keep bursts centered right over the town-center plaza with a festive bouquet spread
    const spreadAng = Math.random() * Math.PI * 2;
    const spreadDist = isFinale ? 1.5 : 3.5 + Math.random() * 8.5;
    const goalX =
      THREE.MathUtils.lerp(startX, this.lastBalloonPos.x, isFinale ? 0.08 : 0.12) +
      Math.cos(spreadAng) * spreadDist;
    const goalZ =
      THREE.MathUtils.lerp(startZ, this.lastBalloonPos.z, isFinale ? 0.08 : 0.12) +
      Math.sin(spreadAng) * spreadDist;

    const gravity = -3.8;
    const vy = (climbHeight - 0.5 * gravity * flightTime * flightTime) / flightTime;
    const vx = (goalX - startX) / flightTime;
    const vz = (goalZ - startZ) / flightTime;

    slot.active = true;
    slot.pos.set(startX, startY, startZ);
    slot.vel.set(vx, vy, vz);
    slot.age = 0;
    slot.maxAge = flightTime;
    slot.burstAlt = targetAlt;
    slot.trailTimer = 0;
    slot.palette = isFinale
      ? [0xff4d79, 0xffe066, 0xfff6cc]
      : FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    slot.pattern = patternOverride ?? PATTERNS[Math.floor(Math.random() * PATTERNS.length)];

    // Distance-attenuated launch whistle (clearly audible from the Ring Road balloon route)
    const dist = slot.pos.distanceTo(this.lastBalloonPos);
    const volScale = THREE.MathUtils.clamp(1.15 - dist / 115, 0.38, 1.0);
    playLaunchSfx(volScale);
  }

  private spawnSpark(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    maxAge: number,
    baseScale: number,
    gravity: number,
    drag: number,
    colorHex: number
  ): void {
    for (const s of this.sparks) {
      if (!s.active) {
        s.active = true;
        s.pos.set(x, y, z);
        s.vel.set(vx, vy, vz);
        s.age = 0;
        s.maxAge = maxAge;
        s.baseScale = baseScale;
        s.gravity = gravity;
        s.drag = drag;
        s.twinklePhase = Math.random() * Math.PI * 2;
        s.color.setHex(colorHex);
        return;
      }
    }
  }

  private spawnFlash(pos: THREE.Vector3, maxAge: number, maxRadius: number, colorHex: number): void {
    for (const f of this.flashes) {
      if (!f.active) {
        f.active = true;
        f.pos.copy(pos);
        f.age = 0;
        f.maxAge = maxAge;
        f.maxRadius = maxRadius;
        f.color.setHex(colorHex);
        return;
      }
    }
  }

  private explodeRocket(
    rocket: FireworkRocket,
    playBurstSfx: (volumeScale: number) => void
  ): void {
    const { pos, palette, pattern } = rocket;

    // 1. Grand dual-layer additive flash halo at burst center
    this.spawnFlash(pos, 0.38, 6.4 + Math.random() * 2.0, palette[0]);
    this.spawnFlash(pos, 0.25, 3.2 + Math.random() * 0.8, 0xffffff);

    // 2. Large, lush multi-layer spark bursts!
    if (pattern === 'iLoveU') {
      // Grand Night Finale: luminous "I ❤️ U" in the night sky facing the player's balloon!
      const toBx = this.lastBalloonPos.x - pos.x;
      const toBz = this.lastBalloonPos.z - pos.z;
      const faceYaw = Math.hypot(toBx, toBz) > 0.2 ? Math.atan2(toBx, toBz) : 0;
      const cosY = Math.cos(faceYaw);
      const sinY = Math.sin(faceYaw);
      const glyphBoost = 1.45;

      const spawnGlyphSpark = (
        localX: number,
        localY: number,
        colorHex: number,
        scale = 1.95
      ) => {
        const sx = localX * glyphBoost;
        const sy = localY * glyphBoost;
        const localZ = (Math.random() - 0.5) * 0.6;
        const vx = sx * cosY + localZ * sinY;
        const vz = -sx * sinY + localZ * cosY;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          vx,
          sy + 1.1,
          vz,
          3.3 + Math.random() * 0.4,
          scale,
          -0.85,
          2.15,
          colorHex
        );
      };

      // Letter "I" on the left (x around -11.5, y from -6.2 to +6.2)
      for (let i = 0; i < 7; i++) {
        const x = -13.8 + (i / 6) * 4.6;
        const col = i % 2 === 0 ? 0xffe066 : 0xfff6cc;
        spawnGlyphSpark(x, 6.2, col);
        spawnGlyphSpark(x, -6.2, col);
      }
      for (let i = 1; i <= 11; i++) {
        const y = -6.2 + (i / 12) * 12.4;
        spawnGlyphSpark(-11.5, y, i % 2 === 0 ? 0xfff6cc : 0xffd166);
      }

      // Vivid glowing Red Heart "❤️" in the center (x around 0)
      const heartCount = 44;
      for (let i = 0; i < heartCount; i++) {
        const th = (i / heartCount) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(th), 3);
        const hy =
          13 * Math.cos(th) -
          5 * Math.cos(2 * th) -
          2 * Math.cos(3 * th) -
          Math.cos(4 * th);
        const col = i % 4 === 0 ? 0xffb3c6 : i % 2 === 0 ? 0xff2a5f : 0xff4d79;
        spawnGlyphSpark(hx * 0.36, hy * 0.36 + 0.4, col, 2.15);
      }
      // Inner heart shimmer so the heart reads unmistakably as ❤️
      for (let i = 0; i < 14; i++) {
        const th = (i / 14) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(th), 3);
        const hy =
          13 * Math.cos(th) -
          5 * Math.cos(2 * th) -
          2 * Math.cos(3 * th) -
          Math.cos(4 * th);
        spawnGlyphSpark(hx * 0.19, hy * 0.19 + 0.4, 0xff85a1, 1.65);
      }

      // Letter "U" on the right (x from +8.8 to +14.2, y from -6.2 to +6.2)
      for (let i = 0; i < 10; i++) {
        const y = 6.2 - (i / 9) * 9.0; // +6.2 down to -2.8
        const col = i % 2 === 0 ? 0xffe066 : 0xfff6cc;
        spawnGlyphSpark(8.8, y, col);
        spawnGlyphSpark(14.2, y, col);
      }
      for (let i = 1; i < 12; i++) {
        const ang = Math.PI + (i / 12) * Math.PI; // semicircle bottom from left to right
        const ux = 11.5 + Math.cos(ang) * 2.7;
        const uy = -2.8 + Math.sin(ang) * 3.4;
        spawnGlyphSpark(ux, uy, i % 2 === 0 ? 0xfff6cc : 0xffd166);
      }
    } else if (pattern === 'heart') {
      // Romantic 3D Heart firework oriented toward the player's balloon!
      const toBx = this.lastBalloonPos.x - pos.x;
      const toBz = this.lastBalloonPos.z - pos.z;
      const faceYaw = Math.hypot(toBx, toBz) > 0.2 ? Math.atan2(toBx, toBz) : 0;
      const cosY = Math.cos(faceYaw);
      const sinY = Math.sin(faceYaw);
      const count = 44;
      for (let i = 0; i < count; i++) {
        const th = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(th), 3);
        const hy =
          13 * Math.cos(th) -
          5 * Math.cos(2 * th) -
          2 * Math.cos(3 * th) -
          Math.cos(4 * th);
        const scale = 0.95;
        const localX = hx * scale;
        const localY = hy * scale;
        const localZ = (Math.random() - 0.5) * 1.4;
        const vx = localX * cosY + localZ * sinY;
        const vz = -localX * sinY + localZ * cosY;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          vx,
          localY + 1.8,
          vz,
          1.9 + Math.random() * 0.5,
          1.75,
          -2.6,
          1.52,
          i % 4 === 0 ? 0xffe5ec : i % 2 === 0 ? 0xff4d8d : 0xff85b3
        );
      }
      // Sparkling golden core inside the heart
      for (let i = 0; i < 16; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const sp = 4.8 + Math.random() * 3.0;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * sp,
          Math.cos(phi) * sp + 1.0,
          Math.sin(phi) * Math.sin(theta) * sp,
          1.5 + Math.random() * 0.4,
          1.45,
          -3.0,
          1.68,
          0xffd166
        );
      }
    } else if (pattern === 'ring') {
      // Saturn Double-Ring + glowing inner star core
      const count = 38;
      const tiltX = (Math.random() - 0.5) * 0.75;
      const tiltZ = (Math.random() - 0.5) * 0.75;
      const rot = new THREE.Euler(tiltX, Math.random() * Math.PI * 2, tiltZ);
      const dir = new THREE.Vector3();
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const speed = 16.5 + Math.random() * 3.0;
        dir.set(Math.cos(ang), 0, Math.sin(ang)).applyEuler(rot);
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          dir.x * speed,
          dir.y * speed + 1.4,
          dir.z * speed,
          1.75 + Math.random() * 0.45,
          1.72,
          -3.4,
          1.58,
          palette[i % 2]
        );
      }
      // Contrasting inner sphere
      for (let i = 0; i < 20; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const sp = 8.2 + Math.random() * 2.6;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * sp,
          Math.cos(phi) * sp + 1.0,
          Math.sin(phi) * Math.sin(theta) * sp,
          1.45 + Math.random() * 0.4,
          1.5,
          -3.2,
          1.78,
          palette[2]
        );
      }
    } else if (pattern === 'willow') {
      // Grand weeping golden willow cascade
      const count = 48;
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 12.8 + Math.random() * 7.0;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed + 2.8,
          Math.sin(phi) * Math.sin(theta) * speed,
          2.3 + Math.random() * 0.7,
          1.65,
          -4.6,
          1.2,
          i % 4 === 0 ? 0xffffff : i % 2 === 0 ? 0xffe680 : 0xffb703
        );
      }
    } else {
      // Grand Double-Layer Chrysanthemum or Rainbow Starburst!
      const outerCount = 46;
      const rainbowHexes = [0xff4d8d, 0xffd166, 0x38bdf8, 0x52e596, 0xc77dff, 0xff9f1c];
      for (let i = 0; i < outerCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 15.0 + Math.random() * 6.5;
        const hex =
          pattern === 'rainbow'
            ? rainbowHexes[i % rainbowHexes.length]
            : palette[i % palette.length];
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed + 1.7,
          Math.sin(phi) * Math.sin(theta) * speed,
          1.75 + Math.random() * 0.6,
          1.75,
          -3.8,
          1.55,
          hex
        );
      }
      // Bright contrasting inner pistil core
      for (let i = 0; i < 18; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 7.2 + Math.random() * 3.0;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed + 1.0,
          Math.sin(phi) * Math.sin(theta) * speed,
          1.35 + Math.random() * 0.4,
          1.48,
          -3.4,
          1.82,
          palette[2]
        );
      }
    }

    const dist = pos.distanceTo(this.lastBalloonPos);
    const volScale = THREE.MathUtils.clamp(1.2 - dist / 120, 0.42, 1.0);
    playBurstSfx(volScale);
  }

  /** Updates scheduling, firework launching, and all active 3D firework particles every frame. */
  public update(dt: number, elapsed: number, ctx: BalloonFireworkUpdateContext): void {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }
    if (this.playerCloudTimer > 0) {
      this.playerCloudTimer = Math.max(0, this.playerCloudTimer - dt);
    }

    if (ctx.playerOnBalloon) {
      this.lastBalloonPos.copy(ctx.balloonWorldPos);
    }

    const distToDojo = Math.hypot(
      ctx.balloonWorldPos.x - DOJO_TRIGGER_X,
      ctx.balloonWorldPos.z - DOJO_TRIGGER_Z
    );

    // Re-arm once the player exits the balloon, flies well clear of the dojo, or it is not night
    if (!ctx.isNight || !ctx.playerOnBalloon || distToDojo > RESET_PASS_RADIUS) {
      this.triggeredThisPass = false;
    }

    // Only rabbits at night launch fireworks for balloons; cancel active launch if time switches away from night
    if (!ctx.isNight && this.phase !== 'idle') {
      this.cancel();
    }

    // Trigger when player rides a balloon near the dojo (武館) at night; fireworks launch from the town center!
    if (
      this.phase === 'idle' &&
      ctx.isNight &&
      ctx.playerOnBalloon &&
      ctx.balloonAltitude >= MIN_BALLOON_ALT &&
      distToDojo <= TRIGGER_RADIUS &&
      !this.triggeredThisPass &&
      this.cooldown <= 0 &&
      !ctx.isBusyGlobal
    ) {
      const chosen = this.pickLauncherRabbit(ctx.activeActor, ctx.canStartForActor);
      if (chosen) {
        this.triggeredThisPass = true;
        ctx.onCancelOtherRoutines?.(chosen);
        cancelNpcBbq(chosen);
        cancelNpcPark(chosen);
        cancelNpcPond(chosen);
        cancelNpcMulledWine(chosen);
        cancelNpcClothingStall(chosen);
        if (chosen.interactionMode !== 'none' || chosen.inRingMatch) {
          clearInteraction(chosen, false);
        }
        chosen.chapelDutyActive = false;
        chosen.flyTimer = 0;
        chosen.pauseTimer = 0;
        chosen.isLaunchingFireworks = true;

        this.launcher = chosen;
        this.walkTimer = 0;
        this.prepAnnounced = false;
        this.standTarget.set(LAUNCH_SPOT_X, getTerrainHeight(LAUNCH_SPOT_X, LAUNCH_SPOT_Z), LAUNCH_SPOT_Z);

        const dToSpot = Math.hypot(
          chosen.doll.root.position.x - LAUNCH_SPOT_X,
          chosen.doll.root.position.z - LAUNCH_SPOT_Z
        );
        if (dToSpot <= 5.0) {
          this.beginPreparingPhase(ctx, elapsed);
        } else {
          this.phase = 'walking';
        }
      }
    }

    // Advance active firework event state machine
    if (this.phase === 'walking') {
      if (!this.launcher || this.launcher === ctx.activeActor || this.launcher.knockedDownTimer > 0) {
        this.cancel();
      } else {
        this.walkTimer += dt;
        if (!this.prepAnnounced && this.walkTimer >= 0.45) {
          this.prepAnnounced = true;
          this.announcePrepToCharacters(this.launcher, ctx);
        }
        const dToSpot = Math.hypot(
          this.launcher.doll.root.position.x - this.standTarget.x,
          this.launcher.doll.root.position.z - this.standTarget.z
        );
        const dToCenter = Math.hypot(
          this.launcher.doll.root.position.x - TOWN_CENTER_X,
          this.launcher.doll.root.position.z - TOWN_CENTER_Z
        );
        // Set up the firework crate once reaching the plaza spot (or promptly once inside town center!)
        if (dToSpot <= 1.2 || (this.walkTimer >= 3.2 && dToCenter <= 15.0) || this.walkTimer >= 6.0) {
          this.beginPreparingPhase(ctx, elapsed);
        }
      }
    } else if (this.phase === 'preparing') {
      if (!this.launcher || this.launcher === ctx.activeActor || this.launcher.knockedDownTimer > 0) {
        this.cancel();
      } else {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.beginLaunchingPhase(ctx, elapsed);
        }
      }
    } else if (this.phase === 'launching') {
      if (!this.launcher || this.launcher === ctx.activeActor || this.launcher.knockedDownTimer > 0) {
        this.cancel();
      } else {
        this.phaseTimer -= dt;
        this.nextRocketTimer -= dt;
        this.lineTimer -= dt;
        this.spectatorLineTimer -= dt;

        if (this.nextRocketTimer <= 0 && this.phaseTimer > 0.35) {
          this.spawnRocket(ctx.playLaunchSfx);
          // Continuous rapid-fire cadence throughout the 5–10s show!
          this.nextRocketTimer = 0.42 + Math.random() * 0.42;
        }

        if (this.lineTimer <= 0 && this.phaseTimer > 1.2) {
          const tr = t().balloon;
          const lines =
            this.launcher === this.sleepy ? tr.fireworkSleepyLines : tr.fireworkHelperLines;
          this.launcher.dialogueCloud.showTemporaryLine(pickLine(lines), 3.0);
          this.lineTimer = 3.0 + Math.random() * 1.4;
        }

        if (this.spectatorLineTimer <= 0 && this.phaseTimer > 1.0) {
          this.announceLauncherToSpectators(this.launcher, ctx.activeActor, 1);
          this.spectatorLineTimer = 4.2;
        }

        if (this.phaseTimer <= 0) {
          // Grand Night Finale: launch the final "I ❤️ U" firework!
          this.spawnRocket(ctx.playLaunchSfx, 'iLoveU');
          this.phase = 'celebrating';
          this.phaseTimer = 4.6;
        }
      }
    } else if (this.phase === 'celebrating') {
      if (!this.launcher || this.launcher === ctx.activeActor || this.launcher.knockedDownTimer > 0) {
        this.cancel();
      } else {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.launcher.isLaunchingFireworks = false;
          this.launcher = null;
          this.phase = 'idle';
          this.crateGroup.visible = false;
          this.lighterGroup.visible = false;
          this.fuseSparkMesh.visible = false;
          this.cooldown = 18.0;
          this.justFinished = true;
        }
      }
    }

    // Always advance in-flight rockets, sparks, and burst flashes even after the rabbit finishes
    this.updateParticles(dt, elapsed, ctx.playBurstSfx);
  }

  /** Animates the assigned rabbit while walking to the plaza or setting off fireworks. */
  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    if (this.launcher !== actor) return;

    if (this.phase === 'walking') {
      const walkSpeed = stepRabbitTowardTarget(
        actor,
        this.standTarget.x,
        this.standTarget.z,
        6.8,
        dt,
        8.5,
        this.colliders
      );
      const pos = actor.doll.root.position;
      const floorY = Math.max(
        getTerrainHeight(pos.x, pos.z),
        getLondonEyeFloorHeight(pos.x, pos.z),
        getBalloonFieldFloorHeight(pos.x, pos.z)
      );
      pos.y += (floorY - pos.y) * (1 - Math.exp(-14 * dt));
      actor.verticalVelocity = 0;
      actor.isGrounded = true;

      // Visibly carry the red firework crate out in front with both paws while hurrying to the plaza!
      const yaw = actor.doll.root.rotation.y;
      const carryBob = Math.abs(Math.sin(elapsed * 10.5)) * 0.04;
      this.crateGroup.visible = true;
      this.crateGroup.position.set(
        pos.x + Math.sin(yaw) * 0.48,
        pos.y + 0.48 + carryBob,
        pos.z + Math.cos(yaw) * 0.48
      );
      this.crateGroup.rotation.y = yaw;
      this.fusePivot.visible = true;
      this.fusePivot.scale.set(1, 1, 1);
      this.fuseSparkMesh.visible = false;
      this.lighterGroup.visible = false;

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: walkSpeed,
        maxSpeed: 6.8,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        fireworkAction: 'carry',
        expression: 'happy',
      });
    } else if (this.phase === 'preparing') {
      const prepElapsed = PREP_DURATION - this.phaseTimer;
      const yaw = this.prepYaw;
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      const rx = fz;
      const rz = -fx;

      let diff = yaw - actor.doll.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      actor.doll.root.rotation.y += diff * Math.min(1, dt * 8.0);

      let action: 'place' | 'lightFuse' | 'coverEars' = 'place';
      if (prepElapsed < 1.15) {
        // Beat 1: Bend/crouch down and gently set the red firework crate onto the ground!
        action = 'place';
        const u = THREE.MathUtils.clamp(prepElapsed / 1.0, 0, 1);
        const s = u * u * (3 - 2 * u);
        const startX = this.prepStartPos.x + fx * 0.48;
        const startZ = this.prepStartPos.z + fz * 0.48;
        const startY = this.prepStartPos.y + 0.48;
        this.crateGroup.position.set(
          THREE.MathUtils.lerp(startX, this.crateWorldPos.x, s),
          THREE.MathUtils.lerp(startY, this.crateWorldPos.y, s),
          THREE.MathUtils.lerp(startZ, this.crateWorldPos.z, s)
        );
        this.crateGroup.rotation.y = yaw;
        actor.doll.root.position.set(
          this.prepStartPos.x,
          getTerrainHeight(this.prepStartPos.x, this.prepStartPos.z),
          this.prepStartPos.z
        );
        this.lighterGroup.visible = false;
        this.fuseSparkMesh.visible = false;
      } else if (prepElapsed < 2.85) {
        // Beat 2: Crouch beside the crate and flick the lighter to light the fuse (點藥引)!
        action = 'lightFuse';
        this.crateGroup.position.copy(this.crateWorldPos);
        this.crateGroup.rotation.y = yaw;
        actor.doll.root.position.set(
          this.prepStartPos.x,
          getTerrainHeight(this.prepStartPos.x, this.prepStartPos.z),
          this.prepStartPos.z
        );

        // Position glowing handheld lighter right next to the fuse tip with flicking motion
        const flick = Math.sin(elapsed * 16.0) * 0.04;
        const tipX = this.crateWorldPos.x - fx * 0.52 + rx * (0.06 + flick);
        const tipZ = this.crateWorldPos.z - fz * 0.52 + rz * (0.06 + flick);
        this.lighterGroup.visible = true;
        this.lighterGroup.position.set(tipX, this.crateWorldPos.y + 0.14, tipZ);
        this.lighterGroup.rotation.y = yaw;
        const flamePulse = 0.85 + Math.sin(elapsed * 28.0) * 0.25;
        this.lighterFlameMesh.scale.set(flamePulse, 0.9 + Math.sin(elapsed * 34.0) * 0.3, flamePulse);
      } else {
        // Beat 3: Cover ears and hop backward excitedly as the sizzling fuse burns into the crate!
        action = 'coverEars';
        this.crateGroup.position.copy(this.crateWorldPos);
        this.crateGroup.rotation.y = yaw;
        this.lighterGroup.visible = false;
        const backU = THREE.MathUtils.clamp((prepElapsed - 2.85) / 0.72, 0, 1);
        const backS = backU * (2 - backU);
        const bx = this.prepStartPos.x - fx * (0.88 * backS);
        const bz = this.prepStartPos.z - fz * (0.88 * backS);
        const hopY = Math.sin(backU * Math.PI) * 0.28;
        actor.doll.root.position.set(bx, getTerrainHeight(bx, bz) + hopY, bz);
      }

      // Once lit (t >= 1.55s), the fuse visibly burns shorter with sizzling golden sparks!
      if (prepElapsed >= 1.55) {
        const burn = THREE.MathUtils.clamp((prepElapsed - 1.55) / (PREP_DURATION - 1.55), 0, 1);
        this.fusePivot.scale.z = Math.max(0.05, 1 - burn);
        const fuseLocalZ = -0.2 - 0.34 * (1 - burn);
        this.fuseSparkMesh.visible = true;
        this.fuseSparkMesh.position.set(0.06, 0.22, fuseLocalZ);
        const spScale = 0.85 + Math.sin(elapsed * 38.0) * 0.35;
        this.fuseSparkMesh.scale.setScalar(spScale);

        this.fuseSparkEmitTimer -= dt;
        if (this.fuseSparkEmitTimer <= 0) {
          this.fuseSparkEmitTimer = 0.055;
          const sparkWx = this.crateWorldPos.x + fx * fuseLocalZ + rx * 0.06;
          const sparkWz = this.crateWorldPos.z + fz * fuseLocalZ + rz * 0.06;
          const sparkWy = this.crateWorldPos.y + 0.23;
          for (let k = 0; k < 2; k++) {
            this.spawnSpark(
              sparkWx,
              sparkWy,
              sparkWz,
              (Math.random() - 0.5) * 1.6,
              1.1 + Math.random() * 1.5,
              (Math.random() - 0.5) * 1.6,
              0.24 + Math.random() * 0.14,
              0.26,
              -5.5,
              1.4,
              k === 0 ? 0xffe066 : 0xff7b1c
            );
          }
        }
      }

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: action === 'coverEars' ? 1.8 : 0,
        maxSpeed: 5.0,
        verticalVelocity: 0,
        isGrounded: action !== 'coverEars' || prepElapsed > 3.57,
        justLanded: false,
        fireworkAction: action,
        expression: 'happy',
      });
    } else if (this.phase === 'launching' || this.phase === 'celebrating') {
      const toBx = this.lastBalloonPos.x - actor.doll.root.position.x;
      const toBz = this.lastBalloonPos.z - actor.doll.root.position.z;
      if (Math.hypot(toBx, toBz) > 0.1) {
        const targetYaw = Math.atan2(toBx, toBz);
        let diff = targetYaw - actor.doll.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        actor.doll.root.rotation.y += diff * Math.min(1, dt * 6.0);
      }

      // Cheerful little celebratory bounce while watching fireworks soar up!
      const baseY = getTerrainHeight(actor.doll.root.position.x, actor.doll.root.position.z);
      const hop = Math.max(0, Math.sin((elapsed - this.hopPhase) * 6.4)) * 0.18;
      actor.doll.root.position.y = baseY + hop;

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 5.0,
        verticalVelocity: 0,
        isGrounded: hop < 0.04,
        justLanded: false,
        waving: true,
        expression: 'happy',
      });
    }
  }

  private updateParticles(
    dt: number,
    elapsed: number,
    playBurstSfx: (volumeScale: number) => void
  ): void {
    // 1. Update ascending rockets
    let activeRocketCount = 0;
    for (let i = 0; i < MAX_ROCKETS; i++) {
      const r = this.rockets[i];
      if (!r.active) continue;

      r.age += dt;
      r.vel.y += -3.8 * dt;
      r.pos.addScaledVector(r.vel, dt);

      // Bright golden propellant trail sparks
      r.trailTimer -= dt;
      if (r.trailTimer <= 0) {
        r.trailTimer = 0.028;
        this.spawnSpark(
          r.pos.x + (Math.random() - 0.5) * 0.16,
          r.pos.y - 0.15,
          r.pos.z + (Math.random() - 0.5) * 0.16,
          (Math.random() - 0.5) * 0.9,
          -1.8 - Math.random() * 0.9,
          (Math.random() - 0.5) * 0.9,
          0.42 + Math.random() * 0.18,
          0.65,
          -2.4,
          1.15,
          0xffe599
        );
      }

      if (r.age >= r.maxAge || r.pos.y >= r.burstAlt) {
        r.active = false;
        this.explodeRocket(r, playBurstSfx);
        continue;
      }

      this.tmpScale.setScalar(1.0 + Math.sin(elapsed * 32 + i) * 0.16);
      this.tmpMatrix.compose(r.pos, this.tmpQuat, this.tmpScale);
      this.rocketMesh.setMatrixAt(activeRocketCount, this.tmpMatrix);
      this.rocketMesh.setColorAt(activeRocketCount, this.tmpColor.setHex(r.palette[0]));
      activeRocketCount++;
    }
    this.rocketMesh.count = activeRocketCount;
    if (activeRocketCount > 0) {
      this.rocketMesh.instanceMatrix.needsUpdate = true;
      if (this.rocketMesh.instanceColor) this.rocketMesh.instanceColor.needsUpdate = true;
    }

    // 2. Update bursting sparks
    let activeSparkCount = 0;
    for (let i = 0; i < MAX_SPARKS; i++) {
      const s = this.sparks[i];
      if (!s.active) continue;

      s.age += dt;
      if (s.age >= s.maxAge) {
        s.active = false;
        continue;
      }

      const dragFactor = Math.exp(-s.drag * dt);
      s.vel.multiplyScalar(dragFactor);
      s.vel.y += s.gravity * dt;
      s.pos.addScaledVector(s.vel, dt);

      const tNorm = s.age / s.maxAge;
      const fade = tNorm < 0.12 ? tNorm / 0.12 : 1.0 - (tNorm - 0.12) / 0.88;
      const twinkle = 0.78 + Math.sin(elapsed * 26 + s.twinklePhase) * 0.22;
      const sc = Math.max(0.01, s.baseScale * fade * twinkle);

      this.tmpScale.setScalar(sc);
      this.tmpMatrix.compose(s.pos, this.tmpQuat, this.tmpScale);
      this.sparkMesh.setMatrixAt(activeSparkCount, this.tmpMatrix);
      this.sparkMesh.setColorAt(activeSparkCount, s.color);
      activeSparkCount++;
    }
    this.sparkMesh.count = activeSparkCount;
    if (activeSparkCount > 0) {
      this.sparkMesh.instanceMatrix.needsUpdate = true;
      if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;
    }

    // 3. Update burst flash cores
    let activeFlashCount = 0;
    for (let i = 0; i < MAX_FLASHES; i++) {
      const f = this.flashes[i];
      if (!f.active) continue;

      f.age += dt;
      if (f.age >= f.maxAge) {
        f.active = false;
        continue;
      }

      const tNorm = f.age / f.maxAge;
      const radius =
        tNorm < 0.35
          ? f.maxRadius * (0.35 + (tNorm / 0.35) * 0.65)
          : f.maxRadius * (1.0 - (tNorm - 0.35) / 0.65);

      this.tmpScale.setScalar(Math.max(0.01, radius));
      this.tmpMatrix.compose(f.pos, this.tmpQuat, this.tmpScale);
      this.flashMesh.setMatrixAt(activeFlashCount, this.tmpMatrix);
      this.flashMesh.setColorAt(activeFlashCount, f.color);
      activeFlashCount++;
    }
    this.flashMesh.count = activeFlashCount;
    if (activeFlashCount > 0) {
      this.flashMesh.instanceMatrix.needsUpdate = true;
      if (this.flashMesh.instanceColor) this.flashMesh.instanceColor.needsUpdate = true;
    }
  }
}
