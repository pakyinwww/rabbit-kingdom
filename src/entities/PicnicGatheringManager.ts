import * as THREE from 'three';
import { IS_MOBILE } from '../config/performance';
import type { ActiveConversationTurn } from '../systems/SeatedChatterSystem';
import { t } from '../i18n/translations';
import { lerpAngle, lerpYaw } from '../utils/angles';
import { pickLine } from '../utils/random';
import type { CircleCollider } from '../world/CottageVillage';
import { getTerrainHeight } from '../world/terrain';
import {
  cancelNpcBbq,
  cancelNpcClothingStall,
  cancelNpcMulledWine,
  cancelNpcPark,
  cancelNpcPlazaBench,
  cancelNpcPond,
  stepRabbitTowardTarget,
  type RabbitActor,
} from './rabbitFamily';

interface PicnicSpotSpec {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly rotY: number;
  readonly primary: string;
  readonly accent: string;
  readonly cushionColors: readonly string[];
}

interface PicnicParticipant {
  actor: RabbitActor;
  seatIndex: number;
  arrived: boolean;
  eatMode: boolean;
  eatToggleTimer: number;
  walkStuckTimer: number;
}

interface ActivePicnic {
  spot: PicnicSpotSpec;
  participants: PicnicParticipant[];
  blanketLaid: boolean;
  durationRemaining: number;
  walkElapsed: number;
  pendingJoinTimer: number;
  pendingJoinActor: RabbitActor | null;
  pendingJoinLine: string;
}

export interface PicnicUpdateContext {
  dt: number;
  elapsed: number;
  isIndoors: boolean;
  isNight: boolean;
  isBlockedByEvent: boolean;
  activeActor: RabbitActor;
  colliders: CircleCollider[];
  isActorFreeForPicnic: (actor: RabbitActor) => boolean;
  activeChatTurn: ActiveConversationTurn | null;
}

// Four picturesque, path-free, tree-free sunny village meadows where bunnies spread their picnic blanket!
const PICNIC_SPOTS: readonly PicnicSpotSpec[] = [
  {
    id: 'nw-meadow',
    x: -8.5,
    z: -17.5,
    rotY: 0.24,
    primary: '#f08c84',
    accent: '#fff9f0',
    cushionColors: ['#ffd8c2', '#d7f0df', '#ffe8a8', '#e6d8f7', '#ffd6e2'],
  },
  {
    id: 'ne-meadow',
    x: 8.5,
    z: -17.0,
    rotY: -0.22,
    primary: '#7ec7a0',
    accent: '#fffdf5',
    cushionColors: ['#ffe5c4', '#ffd6e0', '#d8e8ff', '#fff0b8', '#e5d4f5'],
  },
  {
    id: 'sw-meadow',
    x: -6.5,
    z: 19.5,
    rotY: 0.18,
    primary: '#f0be60',
    accent: '#fffaf0',
    cushionColors: ['#ffd7cf', '#d4edd8', '#d7e5ff', '#f3d9f0', '#ffe9b8'],
  },
  {
    id: 'se-pond-meadow',
    x: 6.8,
    z: 19.8,
    rotY: -0.28,
    primary: '#c39be0',
    accent: '#fff9fd',
    cushionColors: ['#ffd9e6', '#d8f2e1', '#ffebc2', '#d6e6ff', '#ffe0cc'],
  },
];

// 5 cozy seat angles around the 3.6m × 3.6m blanket perimeter (4 NPC seats + 1 open spot)
const SEAT_LOCAL_OFFSETS: ReadonlyArray<{ x: number; z: number; faceYaw: number }> = (() => {
  const radius = 1.24;
  const arr: Array<{ x: number; z: number; faceYaw: number }> = [];
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + 0.32;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    arr.push({
      x,
      z,
      faceYaw: Math.atan2(-x, -z),
    });
  }
  return arr;
})();

const INITIAL_DELAY_MIN = 12;
const INITIAL_DELAY_MAX = 18;
const COOLDOWN_MIN = 36;
const COOLDOWN_MAX = 56;
const PICNIC_DURATION_MIN = 58;
const PICNIC_DURATION_MAX = 84;
const MAX_WALK_DURATION = 34;

function randRange(min: number, max: number): number {
  return min + Math.random() * Math.max(0, max - min);
}

function createGinghamTexture(primaryHex: string, accentHex: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const primary = new THREE.Color(primaryHex);
    const accent = new THREE.Color(accentHex);
    const mid = primary.clone().lerp(accent, 0.52);

    const cells = 8;
    const cellSize = size / cells;
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        const evenX = x % 2 === 0;
        const evenY = y % 2 === 0;
        if (evenX && evenY) {
          ctx.fillStyle = `#${accent.getHexString()}`;
        } else if (!evenX && !evenY) {
          ctx.fillStyle = `#${primary.getHexString()}`;
        } else {
          ctx.fillStyle = `#${mid.getHexString()}`;
        }
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

interface PicnicSpreadRig {
  group: THREE.Group;
  blanketMat: THREE.MeshStandardMaterial;
  cushionMats: THREE.MeshStandardMaterial[];
  lanternGlowMat: THREE.MeshStandardMaterial;
  lanternLight: THREE.PointLight | null;
}

function buildPicnicSpreadRig(): PicnicSpreadRig {
  const group = new THREE.Group();
  group.visible = false;

  const trimMat = new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.92 });
  const blanketMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 });
  const wickerMat = new THREE.MeshStandardMaterial({ color: '#c48d53', roughness: 0.88 });
  const wickerDarkMat = new THREE.MeshStandardMaterial({ color: '#9c6b3b', roughness: 0.9 });
  const napkinMat = new THREE.MeshStandardMaterial({ color: '#f38a8a', roughness: 0.85 });
  const woodTrayMat = new THREE.MeshStandardMaterial({ color: '#cfa06b', roughness: 0.82 });
  const teapotMat = new THREE.MeshStandardMaterial({ color: '#fff1d9', roughness: 0.35 });
  const plateMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 });
  const breadMat = new THREE.MeshStandardMaterial({ color: '#f5dba8', roughness: 0.85 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#fff9f2', roughness: 0.7 });
  const strawberryMat = new THREE.MeshStandardMaterial({ color: '#e6495c', roughness: 0.45 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#61b567', roughness: 0.75 });
  const juiceMat = new THREE.MeshStandardMaterial({
    color: '#ffd166',
    roughness: 0.25,
    transparent: true,
    opacity: 0.88,
  });
  const macaronMats = ['#f8a8be', '#b8e6c1', '#ffe099'].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 })
  );
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d4a656',
    roughness: 0.4,
    metalness: 0.5,
  });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff7dd',
    emissive: '#ffcb6b',
    emissiveIntensity: 0.15,
    roughness: 0.25,
  });

  // 1. Cream scalloped base border + checkered gingham blanket on top
  const border = new THREE.Mesh(new THREE.BoxGeometry(3.78, 0.03, 3.78), trimMat);
  border.position.y = 0.02;
  border.receiveShadow = true;
  group.add(border);

  const cloth = new THREE.Mesh(new THREE.BoxGeometry(3.54, 0.038, 3.54), blanketMat);
  cloth.position.y = 0.032;
  cloth.receiveShadow = true;
  group.add(cloth);

  // 2. Five soft pastel floor cushions around the picnic circle
  const cushionGeo = new THREE.CylinderGeometry(0.36, 0.4, 0.11, 16);
  const cushionMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < SEAT_LOCAL_OFFSETS.length; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: '#ffd8c2', roughness: 0.92 });
    cushionMats.push(mat);
    const c = new THREE.Mesh(cushionGeo, mat);
    c.position.set(SEAT_LOCAL_OFFSETS[i].x, 0.095, SEAT_LOCAL_OFFSETS[i].z);
    c.castShadow = !IS_MOBILE;
    c.receiveShadow = true;
    group.add(c);
  }

  // 3. Woven Wicker Picnic Basket (placed neatly near the back-center)
  const basket = new THREE.Group();
  basket.position.set(-0.24, 0.05, -0.34);
  basket.rotation.y = 0.35;
  group.add(basket);

  const basketBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.42), wickerMat);
  basketBody.position.y = 0.17;
  basketBody.castShadow = !IS_MOBILE;
  basketBody.receiveShadow = true;
  basket.add(basketBody);

  const basketRim = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.06, 0.47), wickerDarkMat);
  basketRim.position.y = 0.34;
  basket.add(basketRim);

  // Slightly popped-open wicker lid + peeking gingham napkin
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.05, 0.24), wickerMat);
  lid.position.set(0, 0.39, -0.09);
  lid.rotation.x = -0.32;
  basket.add(lid);

  const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.26), napkinMat);
  napkin.position.set(0, 0.36, 0.13);
  napkin.rotation.x = 0.26;
  basket.add(napkin);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 8, 16, Math.PI), wickerDarkMat);
  handle.position.set(0, 0.36, 0);
  basket.add(handle);

  // 4. Wooden Tea & Pastry Serving Tray in the center of the blanket
  const tray = new THREE.Group();
  tray.position.set(0.28, 0.055, 0.12);
  tray.rotation.y = -0.25;
  group.add(tray);

  const trayBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.045, 20), woodTrayMat);
  trayBase.position.y = 0.022;
  trayBase.receiveShadow = true;
  tray.add(trayBase);

  // Cute pastel teapot
  const teapotBody = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), teapotMat);
  teapotBody.scale.set(1, 0.85, 1);
  teapotBody.position.set(-0.14, 0.14, -0.1);
  teapotBody.castShadow = !IS_MOBILE;
  tray.add(teapotBody);

  const teapotLid = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), napkinMat);
  teapotLid.position.set(-0.14, 0.26, -0.1);
  tray.add(teapotLid);

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.12, 8), teapotMat);
  spout.position.set(-0.02, 0.16, -0.1);
  spout.rotation.z = -0.85;
  tray.add(spout);

  // Four tiny teacups around the tray
  const cupGeo = new THREE.CylinderGeometry(0.045, 0.036, 0.07, 10);
  for (const [cx, cz] of [
    [0.16, -0.16],
    [0.24, 0.02],
    [0.1, 0.2],
    [-0.18, 0.16],
  ] as const) {
    const cup = new THREE.Mesh(cupGeo, teapotMat);
    cup.position.set(cx, 0.078, cz);
    tray.add(cup);
  }

  // Honey-lemon juice bottle
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.24, 10), juiceMat);
  bottle.position.set(0.02, 0.16, -0.22);
  tray.add(bottle);

  // 5. Dessert & Strawberry Sandwich Plate beside the tray
  const plateGroup = new THREE.Group();
  plateGroup.position.set(-0.28, 0.055, 0.34);
  group.add(plateGroup);

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.24, 0.035, 18), plateMat);
  plate.position.y = 0.018;
  plate.receiveShadow = true;
  plateGroup.add(plate);

  // Two cute layered cream sandwiches
  for (const [sx, sz, rot] of [
    [-0.08, -0.04, 0.35],
    [0.06, -0.07, -0.4],
  ] as const) {
    const sw = new THREE.Group();
    sw.position.set(sx, 0.065, sz);
    sw.rotation.y = rot;
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.11), breadMat);
    const cr = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.032, 0.105), creamMat);
    cr.position.y = 0.025;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.11), breadMat);
    b2.position.y = 0.05;
    sw.add(b1, cr, b2);
    plateGroup.add(sw);
  }

  // Glossy strawberries + pastel macarons
  const berryGeo = new THREE.ConeGeometry(0.042, 0.078, 8);
  const leafGeo = new THREE.CylinderGeometry(0.032, 0.01, 0.016, 6);
  for (const [bx, bz] of [
    [-0.1, 0.11],
    [-0.01, 0.14],
    [0.09, 0.11],
  ] as const) {
    const berry = new THREE.Mesh(berryGeo, strawberryMat);
    berry.rotation.x = Math.PI;
    berry.position.set(bx, 0.065, bz);
    plateGroup.add(berry);
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(bx, 0.102, bz);
    plateGroup.add(leaf);
  }

  const macGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.038, 12);
  for (let i = 0; i < 3; i++) {
    const mac = new THREE.Mesh(macGeo, macaronMats[i]);
    mac.position.set(0.13 - i * 0.04, 0.055 + (i === 2 ? 0.036 : 0), 0.02 + (i % 2) * 0.04);
    plateGroup.add(mac);
  }

  // 6. Warm mini fairy lantern beside the basket (lights up softly during evening/night picnics!)
  const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.54, 8), brassMat);
  lanternPost.position.set(0.46, 0.28, -0.44);
  group.add(lanternPost);

  const lanternBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), lanternGlowMat);
  lanternBulb.position.set(0.46, 0.56, -0.44);
  group.add(lanternBulb);

  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.075, 8), brassMat);
  lanternCap.position.set(0.46, 0.65, -0.44);
  group.add(lanternCap);

  let lanternLight: THREE.PointLight | null = null;
  if (!IS_MOBILE) {
    lanternLight = new THREE.PointLight('#ffcc75', 0, 7.5, 1.8);
    lanternLight.position.set(0.46, 0.62, -0.44);
    group.add(lanternLight);
  }

  return { group, blanketMat, cushionMats, lanternGlowMat, lanternLight };
}

/**
 * Coordinates spontaneous outdoor meadow picnics where 2–4 rabbits lay out a checkered
 * picnic blanket, share sandwiches, strawberries & tea, and chat together via SeatedChatterSystem!
 */
export class PicnicGatheringManager {
  public readonly root = new THREE.Group();
  private readonly rabbits: RabbitActor[];
  private readonly rig: PicnicSpreadRig;
  private readonly textureCache = new Map<string, THREE.CanvasTexture>();

  private active: ActivePicnic | null = null;
  private cooldownTimer = randRange(INITIAL_DELAY_MIN, INITIAL_DELAY_MAX);
  private lastSpotId: string | null = null;
  private unfoldScale = 0;

  constructor(rabbits: RabbitActor[]) {
    this.rabbits = rabbits;
    this.rig = buildPicnicSpreadRig();
    this.root.add(this.rig.group);
  }

  public isActive(): boolean {
    return this.active !== null;
  }

  public isActiveFor(actor: RabbitActor): boolean {
    return this.active !== null && this.active.participants.some((p) => p.actor === actor);
  }

  /**
   * Returns all rabbits currently seated on the unfolded picnic blanket (plus the player if
   * the player is standing/hanging out right on the blanket!) so SeatedChatterSystem runs
   * natural back-and-forth picnic conversations.
   */
  public getSeatedMembersForChatter(activeActor: RabbitActor, isIndoors: boolean): RabbitActor[] {
    if (isIndoors || !this.active || !this.active.blanketLaid) return [];
    const seated: RabbitActor[] = [];
    for (const p of this.active.participants) {
      if (p.arrived) seated.push(p.actor);
    }
    if (seated.length >= 1) {
      const sp = this.active.spot;
      const dx = activeActor.doll.root.position.x - sp.x;
      const dz = activeActor.doll.root.position.z - sp.z;
      if (
        dx * dx + dz * dz <= 2.25 * 2.25 &&
        activeActor.isGrounded &&
        !activeActor.isNpcDriving &&
        !activeActor.isNpcBiking &&
        !activeActor.isOnBus &&
        !activeActor.isOnOutdoorRide &&
        !seated.includes(activeActor)
      ) {
        seated.push(activeActor);
      }
    }
    return seated;
  }

  /** Cleanly releases one rabbit from the picnic (e.g., player talks to them or switches to them). */
  public releaseActor(actor: RabbitActor): void {
    if (!this.active) return;
    const idx = this.active.participants.findIndex((p) => p.actor === actor);
    if (idx < 0) return;

    actor.isOnPicnic = false;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    const pos = actor.doll.root.position;
    pos.y = getTerrainHeight(pos.x, pos.z);
    if (this.active.pendingJoinActor === actor) {
      this.active.pendingJoinActor = null;
      this.active.pendingJoinTimer = -1;
    }
    this.active.participants.splice(idx, 1);

    // If everyone has left or only 1 bunny was left before blanket unfolded, wrap up cleanly
    if (
      this.active.participants.length === 0 ||
      (!this.active.blanketLaid && this.active.participants.length < 2)
    ) {
      this.finishPicnic(false);
    }
  }

  /** Immediately cancels the entire picnic (e.g. during a village-wide Dojo Raid or Wedding Photo). */
  public cancelAll(): void {
    if (!this.active) return;
    this.finishPicnic(false);
  }

  public update(ctx: PicnicUpdateContext): void {
    const { dt, elapsed, isIndoors, isNight, isBlockedByEvent, colliders, activeChatTurn } = ctx;

    this.root.visible = !isIndoors;

    // Update fairy lantern glow for cozy dusk/night ambiance
    const targetGlow = isNight ? 1.55 : 0.14;
    this.rig.lanternGlowMat.emissiveIntensity = THREE.MathUtils.damp(
      this.rig.lanternGlowMat.emissiveIntensity,
      targetGlow,
      4,
      dt
    );
    if (this.rig.lanternLight) {
      const targetLight = isNight && this.unfoldScale > 0.25 && !isIndoors ? 1.85 : 0;
      this.rig.lanternLight.intensity = THREE.MathUtils.damp(
        this.rig.lanternLight.intensity,
        targetLight,
        4,
        dt
      );
    }

    // Smoothly unfold / pack up the 3D picnic spread
    const targetScale = this.active?.blanketLaid ? 1 : 0;
    this.unfoldScale = THREE.MathUtils.damp(this.unfoldScale, targetScale, targetScale > 0 ? 7.5 : 8.5, dt);
    if (this.unfoldScale > 0.01) {
      this.rig.group.visible = true;
      // Subtle bouncy pop on unfold
      const s = Math.min(1, this.unfoldScale);
      const yScale = Math.min(1.06, s * (1 + (1 - s) * 0.22));
      this.rig.group.scale.set(s, yScale, s);
    } else {
      this.unfoldScale = 0;
      this.rig.group.visible = false;
    }

    if (isBlockedByEvent) {
      if (this.active) this.finishPicnic(false);
      return;
    }

    if (!this.active) {
      if (isIndoors) return;
      this.cooldownTimer -= dt;
      if (this.cooldownTimer <= 0) {
        if (!this.tryStartPicnic(ctx.isActorFreeForPicnic)) {
          this.cooldownTimer = 7 + Math.random() * 5;
        }
      }
      return;
    }

    const picnic = this.active;

    // Deliver delayed companion join reply while heading to the meadow
    if (picnic.pendingJoinTimer > 0 && picnic.pendingJoinActor) {
      picnic.pendingJoinTimer -= dt;
      if (picnic.pendingJoinTimer <= 0) {
        if (picnic.participants.some((p) => p.actor === picnic.pendingJoinActor)) {
          picnic.pendingJoinActor.dialogueCloud.showTemporaryLine(picnic.pendingJoinLine, 3.5);
        }
        picnic.pendingJoinActor = null;
        picnic.pendingJoinTimer = -1;
      }
    }

    // Remove any participant that got pulled into another activity/interaction
    for (let i = picnic.participants.length - 1; i >= 0; i--) {
      const p = picnic.participants[i];
      if (this.isActorInterrupted(p.actor, ctx.activeActor)) {
        this.releaseActor(p.actor);
        if (!this.active) return;
      }
    }

    picnic.walkElapsed += dt;
    if (picnic.blanketLaid) {
      picnic.durationRemaining -= dt;
      if (picnic.durationRemaining <= 0) {
        this.finishPicnic(true);
        return;
      }
    } else if (picnic.walkElapsed > MAX_WALK_DURATION) {
      this.finishPicnic(false);
      return;
    }

    const spot = picnic.spot;
    const cosR = Math.cos(spot.rotY);
    const sinR = Math.sin(spot.rotY);

    for (let i = picnic.participants.length - 1; i >= 0; i--) {
      const p = picnic.participants[i];
      const actor = p.actor;
      const localSeat = SEAT_LOCAL_OFFSETS[p.seatIndex] ?? SEAT_LOCAL_OFFSETS[0];
      const wx = spot.x + localSeat.x * cosR + localSeat.z * sinR;
      const wz = spot.z - localSeat.x * sinR + localSeat.z * cosR;

      if (!p.arrived) {
        const pos = actor.doll.root.position;
        const dist = Math.hypot(wx - pos.x, wz - pos.z);
        if (dist <= 0.45) {
          p.arrived = true;
          actor.velocity.set(0, 0, 0);
          actor.verticalVelocity = 0;
          actor.isGrounded = true;
          if (!picnic.blanketLaid) {
            picnic.blanketLaid = true;
            actor.dialogueCloud.showTemporaryLine(pickLine(t().picnic.arriveLines), 3.6);
          }
        } else {
          p.walkStuckTimer += dt;
          if (p.walkStuckTimer > MAX_WALK_DURATION) {
            this.releaseActor(actor);
            if (!this.active) return;
            continue;
          }
          const speed = stepRabbitTowardTarget(actor, wx, wz, 4.6, dt, 9, colliders, 0.36);
          pos.y = getTerrainHeight(pos.x, pos.z);
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed,
            maxSpeed: 4.6,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
          });
          continue;
        }
      }

      // Seated flush on the actual 3D picnic cushion top (rig.y + cushion.y 0.095 + halfH 0.055 = rig.y + 0.15)
      const seatTopY = this.rig.group.position.y + 0.15;
      actor.doll.root.position.set(wx, seatTopY - actor.doll.getSeatedRootOffset(), wz);

      let desiredYaw = Math.atan2(spot.x - wx, spot.z - wz);
      let isCurrentlySpeaking = false;
      if (activeChatTurn) {
        if (activeChatTurn.speaker === actor) {
          isCurrentlySpeaking = true;
          const target = activeChatTurn.listener.doll.root.position;
          const chatYaw = Math.atan2(target.x - wx, target.z - wz);
          desiredYaw = lerpAngle(desiredYaw, chatYaw, 0.45);
        } else if (activeChatTurn.listener === actor) {
          const target = activeChatTurn.speaker.doll.root.position;
          const chatYaw = Math.atan2(target.x - wx, target.z - wz);
          desiredYaw = lerpAngle(desiredYaw, chatYaw, 0.42);
        }
      }
      lerpYaw(actor.doll.root, desiredYaw, 6, dt);
      actor.doll.root.rotation.x = 0;
      actor.doll.root.rotation.z = 0;

      // Alternate between happily munching snacks & relaxed sitting/chatting
      p.eatToggleTimer -= dt;
      if (p.eatToggleTimer <= 0) {
        p.eatMode = !p.eatMode;
        p.eatToggleTimer = p.eatMode ? randRange(3.2, 5.2) : randRange(4.8, 7.6);
      }

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sitting: true,
        eating: p.eatMode && !isCurrentlySpeaking,
        expression: 'happy',
      });
    }
  }

  private isActorInterrupted(actor: RabbitActor, activeActor: RabbitActor): boolean {
    return (
      actor === activeActor ||
      actor.indoorRoom !== null ||
      actor.talkingToPlayer ||
      actor.giftingWithPlayer ||
      actor.giftReactionTimer > 0 ||
      actor.photoPoseActive ||
      actor.knockedDownTimer > 0 ||
      actor.isInDojoRaidEvent ||
      actor.isInStallEvent ||
      actor.isInCatwalkEvent ||
      actor.isInFounderPatrolEvent ||
      actor.isInBandShowEvent ||
      actor.isInLeungKickEvent ||
      actor.isInHomeGathering ||
      actor.isNpcDriving ||
      actor.isNpcBiking ||
      actor.isOnBus ||
      actor.isOnOutdoorRide
    );
  }

  private getBlanketTexture(spot: PicnicSpotSpec): THREE.CanvasTexture {
    const key = `${spot.primary}|${spot.accent}`;
    let tex = this.textureCache.get(key);
    if (!tex) {
      tex = createGinghamTexture(spot.primary, spot.accent);
      this.textureCache.set(key, tex);
    }
    return tex;
  }

  private positionSpreadAtSpot(spot: PicnicSpotSpec): void {
    const groundY = getTerrainHeight(spot.x, spot.z);
    this.rig.group.position.set(spot.x, groundY + 0.015, spot.z);
    this.rig.group.rotation.set(0, spot.rotY, 0);
    this.rig.blanketMat.map = this.getBlanketTexture(spot);
    this.rig.blanketMat.needsUpdate = true;
    for (let i = 0; i < this.rig.cushionMats.length; i++) {
      this.rig.cushionMats[i].color.set(spot.cushionColors[i % spot.cushionColors.length]);
    }
  }

  private tryStartPicnic(isActorFreeForPicnic: (actor: RabbitActor) => boolean): boolean {
    const freePool = this.rabbits.filter((r) => isActorFreeForPicnic(r) && r.isGrounded);
    if (freePool.length < 2) return false;

    const spotChoices = PICNIC_SPOTS.filter((s) => s.id !== this.lastSpotId);
    const spot = spotChoices[Math.floor(Math.random() * spotChoices.length)] ?? PICNIC_SPOTS[0];

    // Pick 2–4 nearby free bunnies (weighted toward 3–4 so it feels like a lively group picnic!)
    const sorted = [...freePool].sort((a, b) => {
      const da = Math.hypot(a.doll.root.position.x - spot.x, a.doll.root.position.z - spot.z);
      const db = Math.hypot(b.doll.root.position.x - spot.x, b.doll.root.position.z - spot.z);
      return da - db;
    });

    const roll = Math.random();
    const desiredCount = roll < 0.25 ? 2 : roll < 0.7 ? 3 : 4;
    const count = Math.min(desiredCount, sorted.length);
    const windowSize = Math.min(sorted.length, Math.max(count + 3, 7));
    const candidates = sorted.slice(0, windowSize);
    // Fisher-Yates partial shuffle for natural variety among nearby bunnies
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const chosen = candidates.slice(0, count);

    // Shuffle seat indices so they sit in a cozy, slightly different arc each time
    const seatIndices = [0, 1, 2, 3, 4];
    for (let i = seatIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [seatIndices[i], seatIndices[j]] = [seatIndices[j], seatIndices[i]];
    }

    const participants: PicnicParticipant[] = chosen.map((actor, idx) => {
      cancelNpcBbq(actor);
      cancelNpcPark(actor);
      cancelNpcPond(actor);
      cancelNpcMulledWine(actor);
      cancelNpcClothingStall(actor);
      cancelNpcPlazaBench(actor);
      actor.doll.setRoastingFood(null);
      actor.isOnPicnic = true;
      actor.velocity.set(0, 0, 0);
      return {
        actor,
        seatIndex: seatIndices[idx],
        arrived: false,
        eatMode: idx % 2 === 0,
        eatToggleTimer: randRange(2.5, 5.5),
        walkStuckTimer: 0,
      };
    });

    this.lastSpotId = spot.id;
    this.positionSpreadAtSpot(spot);

    const lines = t().picnic;
    participants[0].actor.dialogueCloud.showTemporaryLine(pickLine(lines.inviteLines), 3.6);

    this.active = {
      spot,
      participants,
      blanketLaid: false,
      durationRemaining: randRange(PICNIC_DURATION_MIN, PICNIC_DURATION_MAX),
      walkElapsed: 0,
      pendingJoinTimer: 1.3,
      pendingJoinActor: participants[1]?.actor ?? null,
      pendingJoinLine: pickLine(lines.joinLines),
    };
    return true;
  }

  private finishPicnic(showDoneLine: boolean): void {
    const picnic = this.active;
    if (!picnic) return;
    if (showDoneLine && picnic.participants.length > 0) {
      const speaker = picnic.participants.find((p) => p.arrived)?.actor ?? picnic.participants[0].actor;
      speaker.dialogueCloud.showTemporaryLine(pickLine(t().picnic.doneLines), 3.6);
    }
    for (const p of picnic.participants) {
      const actor = p.actor;
      actor.isOnPicnic = false;
      actor.velocity.set(0, 0, 0);
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
      const pos = actor.doll.root.position;
      pos.y = getTerrainHeight(pos.x, pos.z);
    }
    this.active = null;
    this.cooldownTimer = randRange(COOLDOWN_MIN, COOLDOWN_MAX);
  }
}
