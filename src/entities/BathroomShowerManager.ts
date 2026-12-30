import * as THREE from 'three';
import { pickLine } from '../utils/random';
import { t } from '../i18n/translations';
import type { CottageInterior } from '../world/CottageInterior';
import type { RabbitActor } from './rabbitFamily';

const SHOWER_CANDIDATE_IDS = [
  'maple',
  'poppy',
  'plum',
  'chloe',
  'clover',
  'shaggy',
  'willow',
  'heartie',
  'velvet',
  'noel',
  'peachy',
  'bluebell',
  'bean',
];

export type BathroomActivity = 'shower' | 'toilet';

interface SavedBatherTransform {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  visible: boolean;
}

interface KitchenWalkoutState {
  actor: RabbitActor;
  activity: BathroomActivity;
  saved: SavedBatherTransform;
  phase: 'waiting' | 'walking';
  waitTimer: number;
  waypointIndex: number;
}

const DINING_EXIT_WAYPOINTS: Array<[number, number]> = [
  [-2.55, 1.45],
  [-0.95, 2.25],
  [0.0, 3.25],
];

/**
 * Manages occasional village rabbits inside the village-center cottage's bathroom:
 * - `'shower'`: taking a foamy shower inside the bathtub
 * - `'toilet'`: using the toilet and forgetting to lock the door!
 *
 * If anyone walks in while a rabbit is using the bathroom, the rabbit panics,
 * hops in shock, and shouts! When leaving the bathroom back into the dining/kitchen room,
 * the rabbit steps out of the clock door and walks right past the dining table to exit.
 */
export class BathroomShowerManager {
  private readonly interior: CottageInterior;
  private readonly rabbits: RabbitActor[];

  private scheduledBatherId: string | null = null;
  private scheduledActivity: BathroomActivity = 'shower';
  private scheduleTimer = 0;
  private lastBatherId: string | null = null;
  private forcedDevBatherId: string | null = null;

  private activeBather: RabbitActor | null = null;
  private activeActivity: BathroomActivity = 'shower';
  private savedTransform: SavedBatherTransform | null = null;
  private inBathroomWithBather = false;
  private walkout: KitchenWalkoutState | null = null;

  private screamRepeatTimer = 0;
  private proximityPanicCooldown = 0;
  private hopOffset = 0;
  private hopVel = 0;

  constructor(interior: CottageInterior, rabbits: RabbitActor[]) {
    this.interior = interior;
    this.rabbits = rabbits;

    // Seed with ~72% chance a bunny is already using the bathroom (50% shower / 50% toilet!)
    if (Math.random() < 0.72) {
      this.scheduledBatherId = this.pickNextBatherId();
      this.scheduledActivity = Math.random() < 0.5 ? 'shower' : 'toilet';
      this.scheduleTimer = 60 + Math.random() * 40;
    } else {
      this.scheduledBatherId = null;
      this.scheduleTimer = 24 + Math.random() * 20;
    }
  }

  private pickNextBatherId(): string {
    const pool = SHOWER_CANDIDATE_IDS.filter((id) => id !== this.lastBatherId);
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? SHOWER_CANDIDATE_IDS[0];
    this.lastBatherId = chosen;
    return chosen;
  }

  /** Dev helper to force a specific rabbit (or `'any'`) into `'shower'` or `'toilet'` right now. */
  public setBatherForDev(
    rabbitId: string | null,
    activity: BathroomActivity = 'shower'
  ): void {
    if (rabbitId === null) {
      this.forcedDevBatherId = null;
      this.scheduledBatherId = null;
      this.scheduleTimer = 90;
      return;
    }
    const chosen = rabbitId === 'any' ? this.pickNextBatherId() : rabbitId;
    this.forcedDevBatherId = chosen;
    this.scheduledBatherId = chosen;
    this.scheduledActivity = activity;
    this.scheduleTimer = 180;
  }

  public isSomeoneScheduledToShower(): boolean {
    return this.scheduledBatherId !== null;
  }

  public isOccupied(): boolean {
    return this.inBathroomWithBather && this.activeBather !== null;
  }

  public getActiveActivity(): BathroomActivity | null {
    return this.isOccupied() ? this.activeActivity : null;
  }

  public isTubOccupied(): boolean {
    return this.inBathroomWithBather && this.activeBather !== null && this.activeActivity === 'shower';
  }

  public isToiletOccupied(): boolean {
    return this.inBathroomWithBather && this.activeBather !== null && this.activeActivity === 'toilet';
  }

  public getActiveBather(): RabbitActor | null {
    return this.inBathroomWithBather ? this.activeBather : null;
  }

  public getKitchenWalkoutActor(): RabbitActor | null {
    return this.walkout && this.walkout.phase === 'walking' ? this.walkout.actor : null;
  }

  public updateSchedule(dt: number): void {
    if (this.inBathroomWithBather || this.forcedDevBatherId) return;
    this.scheduleTimer -= dt;
    if (this.scheduleTimer <= 0) {
      if (this.scheduledBatherId === null) {
        this.scheduledBatherId = this.pickNextBatherId();
        this.scheduledActivity = Math.random() < 0.5 ? 'shower' : 'toilet';
        this.scheduleTimer = 55 + Math.random() * 40;
      } else {
        this.scheduledBatherId = null;
        this.scheduleTimer = 24 + Math.random() * 22;
      }
    }
  }

  /**
   * Called right when the player opens the clock door and steps into the bathroom.
   * Returns true if a showering rabbit was caught and screamed!
   */
  public onEnterBathroom(
    activeActor: RabbitActor,
    busyKitchenActors: RabbitActor[]
  ): boolean {
    this.cleanupWalkout();
    this.cleanupBather();
    this.inBathroomWithBather = false;

    if (!this.scheduledBatherId) {
      this.interior.setShowerRunning(false);
      return false;
    }

    const busySet = new Set<RabbitActor>([activeActor, ...busyKitchenActors]);
    let chosen: RabbitActor | null =
      this.rabbits.find((r) => r.doll.config.id === this.scheduledBatherId) ?? null;

    if (!chosen || busySet.has(chosen)) {
      // Pick an alternate free bunny if the scheduled one happens to be controlled or sitting in the kitchen
      for (const id of SHOWER_CANDIDATE_IDS) {
        const cand = this.rabbits.find((r) => r.doll.config.id === id);
        if (
          cand &&
          !busySet.has(cand) &&
          !cand.isNpcDriving &&
          !cand.isNpcBiking &&
          !cand.isOnBus &&
          !cand.isOnOutdoorRide
        ) {
          chosen = cand;
          break;
        }
      }
    }

    if (!chosen) {
      this.interior.setShowerRunning(false);
      return false;
    }

    this.activeBather = chosen;
    this.activeActivity = this.scheduledActivity;
    this.savedTransform = {
      pos: chosen.doll.root.position.clone(),
      rot: chosen.doll.root.rotation.clone(),
      visible: chosen.doll.root.visible,
    };
    this.inBathroomWithBather = true;

    chosen.doll.root.visible = true;
    chosen.doll.setSelected(false);
    chosen.doll.setSweating(true);

    if (this.activeActivity === 'shower') {
      // Place the showering bunny inside the bathtub right under the running showerhead!
      chosen.doll.setBathingMode(true);
      chosen.dialogueCloud.setVerticalOffset(-0.08);
      this.interior.setShowerRunning(true);

      const tubPos = this.interior.bathSeatPos;
      const baseY = tubPos.y - chosen.doll.getSeatedRootOffset();
      chosen.doll.root.position.set(tubPos.x, baseY, tubPos.z - 0.15);
      chosen.doll.root.rotation.set(0, -Math.PI * 0.72, 0);

      this.hopOffset = 0;
      this.hopVel = 3.8;
      this.screamRepeatTimer = 4.4;
      this.proximityPanicCooldown = 1.6;

      const tr = t().cottage.bathroomShower;
      chosen.dialogueCloud.showScreamLine(pickLine(tr.initialScreamLines), 4.6);
      activeActor.dialogueCloud.showTemporaryLine(pickLine(tr.playerSorryLines), 3.6);
    } else {
      // Sitting on the toilet after forgetting to lock the bathroom door!
      chosen.doll.setBathingMode(false);
      chosen.dialogueCloud.setVerticalOffset(-0.12);
      this.interior.setShowerRunning(false);

      const toiletPos = this.interior.toiletSeatPos;
      const baseY = toiletPos.y - chosen.doll.getSeatedRootOffset();
      chosen.doll.root.position.set(toiletPos.x, baseY, toiletPos.z);
      chosen.doll.root.rotation.set(0, 0, 0);

      this.hopOffset = 0;
      this.hopVel = 2.8;
      this.screamRepeatTimer = 4.4;
      this.proximityPanicCooldown = 1.6;

      const tr = t().cottage.bathroomToilet;
      chosen.dialogueCloud.showScreamLine(pickLine(tr.initialScreamLines), 4.6);
      activeActor.dialogueCloud.showTemporaryLine(pickLine(tr.playerSorryLines), 3.6);
    }
    return true;
  }

  /**
   * Called when the player exits the bathroom (to the kitchen/dining area, or fully out of the cottage).
   * When returning to the dining/kitchen area after catching a rabbit in the bathroom, the rabbit
   * finishes up briefly and walks out of the clock door right past the dining table to the front exit!
   */
  public onExitBathroom(returningToKitchen = false): void {
    if (returningToKitchen && this.inBathroomWithBather && this.activeBather && this.savedTransform) {
      const actor = this.activeBather;
      const saved = this.savedTransform;
      const activity = this.activeActivity;
      actor.doll.setBathingMode(false);
      actor.doll.setSweating(false);
      actor.doll.root.visible = false;
      actor.dialogueCloud.setVerticalOffset(0);
      actor.dialogueCloud.hideImmediately(0.3);

      this.activeBather = null;
      this.savedTransform = null;
      this.inBathroomWithBather = false;
      this.hopOffset = 0;
      this.hopVel = 0;
      this.interior.setShowerRunning(false);

      this.walkout = {
        actor,
        activity,
        saved,
        phase: 'waiting',
        waitTimer: 1.8,
        waypointIndex: 0,
      };
      if (!this.forcedDevBatherId) {
        this.scheduledBatherId = null;
        this.scheduleTimer = 28 + Math.random() * 20;
      }
      return;
    }

    this.cleanupWalkout();
    this.cleanupBather();
    this.interior.setShowerRunning(false);
    this.inBathroomWithBather = false;
    // Keep them finishing their shower briefly before cycling off unless dev-forced
    if (!this.forcedDevBatherId && this.scheduledBatherId !== null) {
      this.scheduleTimer = Math.min(this.scheduleTimer, 22 + Math.random() * 14);
    }
  }

  /** Animates the bathroom rabbit stepping out of the clock door and walking across the dining area to exit! */
  public updateKitchenWalkout(dt: number, elapsed: number, isNight: boolean): void {
    const w = this.walkout;
    if (!w) return;

    if (w.phase === 'waiting') {
      w.waitTimer -= dt;
      if (w.waitTimer <= 0) {
        w.phase = 'walking';
        w.waypointIndex = 0;
        w.actor.doll.root.visible = true;
        w.actor.doll.setSelected(false);
        w.actor.doll.root.position.copy(this.interior.clockDoorReturnPos);
        w.actor.doll.root.rotation.set(0, Math.PI / 2, 0);
        const lines =
          w.activity === 'toilet'
            ? t().cottage.bathroomToilet.walkoutLines
            : t().cottage.bathroomShower.walkoutLines;
        w.actor.dialogueCloud.showTemporaryLine(pickLine(lines), 4.0);
      }
      return;
    }

    const wp = DINING_EXIT_WAYPOINTS[w.waypointIndex];
    if (!wp) {
      this.cleanupWalkout();
      return;
    }

    const pos = w.actor.doll.root.position;
    const dx = wp[0] - pos.x;
    const dz = wp[1] - pos.z;
    const dist = Math.hypot(dx, dz);
    const speed = 2.15;

    if (dist <= 0.22) {
      w.waypointIndex++;
      if (w.waypointIndex >= DINING_EXIT_WAYPOINTS.length) {
        this.cleanupWalkout();
        return;
      }
    } else {
      const step = Math.min(dist, speed * dt);
      pos.x += (dx / dist) * step;
      pos.z += (dz / dist) * step;
      pos.y = 0;
      const targetYaw = Math.atan2(dx, dz);
      const diff = Math.atan2(
        Math.sin(targetYaw - w.actor.doll.root.rotation.y),
        Math.cos(targetYaw - w.actor.doll.root.rotation.y)
      );
      w.actor.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
    }

    w.actor.doll.updateAnimation({
      dt,
      elapsed,
      speed,
      maxSpeed: 3.4,
      verticalVelocity: 0,
      isGrounded: true,
      justLanded: false,
      expression: w.activity === 'toilet' ? 'blush' : 'happy',
    });
    w.actor.dialogueCloud.deferRandomLine(2.5, true);
    w.actor.dialogueCloud.update(dt, elapsed, false, 0, false, isNight, true);
  }

  private cleanupWalkout(): void {
    if (!this.walkout) return;
    const { actor, saved } = this.walkout;
    actor.doll.setBathingMode(false);
    actor.doll.setSweating(false);
    actor.dialogueCloud.setVerticalOffset(0);
    actor.doll.root.position.copy(saved.pos);
    actor.doll.root.rotation.copy(saved.rot);
    actor.doll.root.visible = saved.visible;
    actor.dialogueCloud.hideImmediately(0.4);
    this.walkout = null;
  }

  public updateBathroom(
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    isNight: boolean
  ): void {
    if (!this.inBathroomWithBather || !this.activeBather) return;
    const bather = this.activeBather;

    // Bounce in startled panic inside the tub
    if (this.hopOffset > 0 || this.hopVel > 0) {
      this.hopVel -= 22 * dt;
      this.hopOffset += this.hopVel * dt;
      if (this.hopOffset <= 0) {
        this.hopOffset = 0;
        this.hopVel = 0;
      }
    }

    const isShower = this.activeActivity === 'shower';
    const seatAnchor = isShower ? this.interior.bathSeatPos : this.interior.toiletSeatPos;
    const baseY = seatAnchor.y - bather.doll.getSeatedRootOffset();
    const panicShakeX = Math.sin(elapsed * 26) * (isShower ? 0.035 : 0.025);
    bather.doll.root.position.set(
      seatAnchor.x + panicShakeX,
      baseY + this.hopOffset * (isShower ? 1 : 0.55),
      seatAnchor.z + (isShower ? -0.15 : 0)
    );

    if (isShower) {
      // Track the intruding player with wide panicked eyes!
      const targetYaw = Math.atan2(
        playerPos.x - bather.doll.root.position.x,
        playerPos.z - bather.doll.root.position.z
      );
      const diff = Math.atan2(
        Math.sin(targetYaw - bather.doll.root.rotation.y),
        Math.cos(targetYaw - bather.doll.root.rotation.y)
      );
      bather.doll.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
    } else {
      // Stay seated facing forward off the toilet, twisting slightly toward the doorway!
      const dx = playerPos.x - seatAnchor.x;
      const dz = Math.max(0.4, playerPos.z - seatAnchor.z);
      const targetYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.45, 0.45);
      bather.doll.root.rotation.y = THREE.MathUtils.lerp(
        bather.doll.root.rotation.y,
        targetYaw,
        1 - Math.exp(-10 * dt)
      );
    }

    if (this.proximityPanicCooldown > 0) {
      this.proximityPanicCooldown = Math.max(0, this.proximityPanicCooldown - dt);
    }

    const approachPos = isShower ? this.interior.bathStandPos : this.interior.toiletStandPos;
    const distToSpot = Math.hypot(
      playerPos.x - approachPos.x,
      playerPos.z - approachPos.z
    );

    this.screamRepeatTimer -= dt;
    if (
      this.screamRepeatTimer <= 0 ||
      (distToSpot < 1.85 && this.proximityPanicCooldown <= 0)
    ) {
      const lines = isShower
        ? t().cottage.bathroomShower.lingerScreamLines
        : t().cottage.bathroomToilet.lingerScreamLines;
      bather.dialogueCloud.showScreamLine(pickLine(lines), 4.0);
      this.hopVel = isShower ? 3.2 : 2.4;
      this.screamRepeatTimer = 4.2 + Math.random() * 1.4;
      this.proximityPanicCooldown = 3.2;
    }

    bather.doll.updateAnimation({
      dt,
      elapsed,
      speed: 0,
      maxSpeed: 4.0,
      verticalVelocity: this.hopVel,
      isGrounded: this.hopOffset <= 0.01,
      justLanded: false,
      sitting: true,
      bathing: isShower,
      screaming: true,
    });
    bather.dialogueCloud.deferRandomLine(2.5, true);
    bather.dialogueCloud.update(dt, elapsed, false, 0, false, isNight, true);
  }

  private cleanupBather(): void {
    if (this.activeBather && this.savedTransform) {
      this.activeBather.doll.setBathingMode(false);
      this.activeBather.doll.setSweating(false);
      this.activeBather.dialogueCloud.setVerticalOffset(0);
      this.activeBather.doll.root.position.copy(this.savedTransform.pos);
      this.activeBather.doll.root.rotation.copy(this.savedTransform.rot);
      this.activeBather.doll.root.visible = this.savedTransform.visible;
      this.activeBather.dialogueCloud.hideImmediately(0.4);
    }
    this.activeBather = null;
    this.savedTransform = null;
    this.hopOffset = 0;
    this.hopVel = 0;
  }
}
