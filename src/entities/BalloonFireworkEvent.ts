import * as THREE from 'three';
import { t } from '../i18n/translations';
import { type CircleCollider } from '../world/CottageVillage';
import { getTerrainHeight } from '../world/terrain';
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

export type BalloonFireworkPhase = 'idle' | 'walking' | 'launching' | 'celebrating';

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

const TRIGGER_RADIUS = 30.0;
const RESET_PASS_RADIUS = 38.0;
const MIN_BALLOON_ALT = 7.5;

const MAX_ROCKETS = 18;
const MAX_SPARKS = 1200;
const MAX_FLASHES = 28;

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
 * midway over the village plaza at night:
 * - Prefers 訓覺兔 (`bluebell`); if he is busy (or is the player), delegates to the nearest free rabbit.
 * - Continuously launches colorful 3D fireworks for 5–10 seconds right below the balloon!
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

  // Pass tracking so it fires once per town-center pass, then re-arms after leaving or re-boarding
  private triggeredThisPass = false;
  private cooldown = 0;
  private tubeCursor = 0;

  private readonly lastBalloonPos = new THREE.Vector3();
  private readonly standTarget = new THREE.Vector3(LAUNCH_SPOT_X, 0, LAUNCH_SPOT_Z);
  private readonly crateWorldPos = new THREE.Vector3();

  // 3D Props & Pooled Instanced Particle Meshes (zero per-frame allocations!)
  private readonly root = new THREE.Group();
  private readonly crateGroup: THREE.Group;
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

    // 1. Cute festive red & gold firework mortar crate placed beside the rabbit
    this.crateGroup = this.buildFireworkCrate();
    this.crateGroup.visible = false;
    this.root.add(this.crateGroup);

    // 2. Pooled InstancedMeshes for ascending rockets, bursting sparks, and glowing flash halos
    const rocketGeo = new THREE.SphereGeometry(0.21, 8, 6);
    const rocketMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    });
    this.rocketMesh = new THREE.InstancedMesh(rocketGeo, rocketMat, MAX_ROCKETS);
    this.rocketMesh.frustumCulled = false;
    this.rocketMesh.count = 0;
    this.root.add(this.rocketMesh);

    const sparkGeo = new THREE.OctahedronGeometry(0.25, 0);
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

    return g;
  }

  public isActive(): boolean {
    return this.phase !== 'idle';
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

  public cancel(actor?: RabbitActor): void {
    if (actor && this.launcher !== actor) return;
    if (this.launcher) {
      this.launcher.isLaunchingFireworks = false;
      this.launcher = null;
    }
    this.phase = 'idle';
    this.phaseTimer = 0;
    this.walkTimer = 0;
    this.crateGroup.visible = false;
  }

  private pickLauncherRabbit(
    activeActor: RabbitActor,
    canStart: (actor: RabbitActor) => boolean
  ): RabbitActor | null {
    // 1. Prioritize 訓覺兔 (bluebell) if he is not busy and not the player!
    if (this.sleepy && this.sleepy !== activeActor && canStart(this.sleepy)) {
      return this.sleepy;
    }
    // 2. Otherwise pick the closest free rabbit to the Town Center plaza!
    let best: RabbitActor | null = null;
    let bestDistSq = Infinity;
    for (const r of this.rabbits) {
      if (r === activeActor || r === this.sleepy) continue;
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

    // Place the firework mortar crate 0.85m in front of the rabbit toward the balloon
    const toBx = this.lastBalloonPos.x - actor.doll.root.position.x;
    const toBz = this.lastBalloonPos.z - actor.doll.root.position.z;
    const yaw = Math.hypot(toBx, toBz) > 0.1 ? Math.atan2(toBx, toBz) : 0;
    actor.doll.root.rotation.y = yaw;

    const cx = actor.doll.root.position.x + Math.sin(yaw) * 0.82;
    const cz = actor.doll.root.position.z + Math.cos(yaw) * 0.82;
    const cy = getTerrainHeight(cx, cz);
    this.crateWorldPos.set(cx, cy, cz);
    this.crateGroup.position.copy(this.crateWorldPos);
    this.crateGroup.rotation.y = yaw;
    this.crateGroup.visible = true;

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

    // Aim bursts into the sky around the town center / balloon viewing altitude
    const targetAlt = isFinale
      ? THREE.MathUtils.clamp(Math.max(this.lastBalloonPos.y + 3.0, 19.0), 17.5, 29.0)
      : THREE.MathUtils.clamp(
          this.lastBalloonPos.y + (Math.random() * 8.0 - 3.5),
          14.5,
          27.5
        );
    const climbHeight = Math.max(8.0, targetAlt - startY);
    const flightTime = isFinale ? 0.92 : 0.72 + Math.random() * 0.34;

    // Slight horizontal spread around the town center so bursts frame the balloon beautifully
    const spreadAng = Math.random() * Math.PI * 2;
    const spreadDist = isFinale ? 1.2 : 2.5 + Math.random() * 6.5;
    const goalX =
      THREE.MathUtils.lerp(startX, this.lastBalloonPos.x, isFinale ? 0.28 : 0.38) +
      Math.cos(spreadAng) * spreadDist;
    const goalZ =
      THREE.MathUtils.lerp(startZ, this.lastBalloonPos.z, isFinale ? 0.28 : 0.38) +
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

    // Distance-attenuated launch whistle
    const dist = slot.pos.distanceTo(this.lastBalloonPos);
    const volScale = THREE.MathUtils.clamp(1.15 - dist / 65, 0.25, 1.0);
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
    this.spawnFlash(pos, 0.34, 3.8 + Math.random() * 1.2, palette[0]);
    this.spawnFlash(pos, 0.22, 1.9 + Math.random() * 0.5, 0xffffff);

    // 2. Large, lush multi-layer spark bursts!
    if (pattern === 'iLoveU') {
      // Grand Night Finale: luminous "I ❤️ U" in the night sky facing the player's balloon!
      const toBx = this.lastBalloonPos.x - pos.x;
      const toBz = this.lastBalloonPos.z - pos.z;
      const faceYaw = Math.hypot(toBx, toBz) > 0.2 ? Math.atan2(toBx, toBz) : 0;
      const cosY = Math.cos(faceYaw);
      const sinY = Math.sin(faceYaw);

      const spawnGlyphSpark = (
        localX: number,
        localY: number,
        colorHex: number,
        scale = 1.65
      ) => {
        const localZ = (Math.random() - 0.5) * 0.45;
        const vx = localX * cosY + localZ * sinY;
        const vz = -localX * sinY + localZ * cosY;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          vx,
          localY + 0.9,
          vz,
          3.1 + Math.random() * 0.35,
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
        spawnGlyphSpark(hx * 0.36, hy * 0.36 + 0.4, col, 1.78);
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
        spawnGlyphSpark(hx * 0.19, hy * 0.19 + 0.4, 0xff85a1, 1.35);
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
        const scale = 0.62;
        const localX = hx * scale;
        const localY = hy * scale;
        const localZ = (Math.random() - 0.5) * 1.1;
        const vx = localX * cosY + localZ * sinY;
        const vz = -localX * sinY + localZ * cosY;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          vx,
          localY + 1.4,
          vz,
          1.7 + Math.random() * 0.45,
          1.45,
          -2.6,
          1.55,
          i % 4 === 0 ? 0xffe5ec : i % 2 === 0 ? 0xff4d8d : 0xff85b3
        );
      }
      // Sparkling golden core inside the heart
      for (let i = 0; i < 16; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const sp = 3.2 + Math.random() * 2.0;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * sp,
          Math.cos(phi) * sp + 0.8,
          Math.sin(phi) * Math.sin(theta) * sp,
          1.35 + Math.random() * 0.35,
          1.15,
          -3.0,
          1.7,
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
        const speed = 11.2 + Math.random() * 2.0;
        dir.set(Math.cos(ang), 0, Math.sin(ang)).applyEuler(rot);
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          dir.x * speed,
          dir.y * speed + 1.1,
          dir.z * speed,
          1.55 + Math.random() * 0.4,
          1.42,
          -3.4,
          1.6,
          palette[i % 2]
        );
      }
      // Contrasting inner sphere
      for (let i = 0; i < 20; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const sp = 5.4 + Math.random() * 1.8;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * sp,
          Math.cos(phi) * sp + 0.8,
          Math.sin(phi) * Math.sin(theta) * sp,
          1.25 + Math.random() * 0.35,
          1.2,
          -3.2,
          1.8,
          palette[2]
        );
      }
    } else if (pattern === 'willow') {
      // Grand weeping golden willow cascade
      const count = 48;
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 8.4 + Math.random() * 4.8;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed + 2.2,
          Math.sin(phi) * Math.sin(theta) * speed,
          2.0 + Math.random() * 0.65,
          1.32,
          -4.6,
          1.22,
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
        const speed = 9.8 + Math.random() * 4.4;
        const hex =
          pattern === 'rainbow'
            ? rainbowHexes[i % rainbowHexes.length]
            : palette[i % palette.length];
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed + 1.3,
          Math.sin(phi) * Math.sin(theta) * speed,
          1.55 + Math.random() * 0.55,
          1.42,
          -3.8,
          1.58,
          hex
        );
      }
      // Bright contrasting inner pistil core
      for (let i = 0; i < 18; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 4.6 + Math.random() * 2.0;
        this.spawnSpark(
          pos.x,
          pos.y,
          pos.z,
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed + 0.8,
          Math.sin(phi) * Math.sin(theta) * speed,
          1.15 + Math.random() * 0.35,
          1.18,
          -3.4,
          1.85,
          palette[2]
        );
      }
    }

    const dist = pos.distanceTo(this.lastBalloonPos);
    const volScale = THREE.MathUtils.clamp(1.2 - dist / 68, 0.28, 1.0);
    playBurstSfx(volScale);
  }

  /** Updates scheduling, firework launching, and all active 3D firework particles every frame. */
  public update(dt: number, elapsed: number, ctx: BalloonFireworkUpdateContext): void {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }

    if (ctx.playerOnBalloon) {
      this.lastBalloonPos.copy(ctx.balloonWorldPos);
    }

    const distToTownCenter = Math.hypot(
      ctx.balloonWorldPos.x - TOWN_CENTER_X,
      ctx.balloonWorldPos.z - TOWN_CENTER_Z
    );

    // Re-arm once the player exits the balloon, flies well clear of the town center, or it is not night
    if (!ctx.isNight || !ctx.playerOnBalloon || distToTownCenter > RESET_PASS_RADIUS) {
      this.triggeredThisPass = false;
    }

    // Only rabbits at night launch fireworks for balloons; cancel active launch if time switches away from night
    if (!ctx.isNight && this.phase !== 'idle') {
      this.cancel();
    }

    // Trigger when player rides a balloon midway over the town center at night!
    if (
      this.phase === 'idle' &&
      ctx.isNight &&
      ctx.playerOnBalloon &&
      ctx.balloonAltitude >= MIN_BALLOON_ALT &&
      distToTownCenter <= TRIGGER_RADIUS &&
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
        this.standTarget.set(LAUNCH_SPOT_X, getTerrainHeight(LAUNCH_SPOT_X, LAUNCH_SPOT_Z), LAUNCH_SPOT_Z);

        const dToSpot = Math.hypot(
          chosen.doll.root.position.x - LAUNCH_SPOT_X,
          chosen.doll.root.position.z - LAUNCH_SPOT_Z
        );
        if (dToSpot <= 5.0) {
          this.beginLaunchingPhase(ctx, elapsed);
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
        const dToSpot = Math.hypot(
          this.launcher.doll.root.position.x - this.standTarget.x,
          this.launcher.doll.root.position.z - this.standTarget.z
        );
        const dToCenter = Math.hypot(
          this.launcher.doll.root.position.x - TOWN_CENTER_X,
          this.launcher.doll.root.position.z - TOWN_CENTER_Z
        );
        // Start launching immediately upon reaching the plaza spot (or promptly once inside town center!)
        if (dToSpot <= 1.2 || (this.walkTimer >= 3.2 && dToCenter <= 15.0) || this.walkTimer >= 6.0) {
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
          this.phaseTimer = 2.8;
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
          this.cooldown = 18.0;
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
      stepRabbitTowardTarget(
        actor,
        this.standTarget.x,
        this.standTarget.z,
        6.8,
        dt,
        8.5,
        this.colliders
      );
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: Math.hypot(actor.velocity.x, actor.velocity.z),
        maxSpeed: 6.8,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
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
